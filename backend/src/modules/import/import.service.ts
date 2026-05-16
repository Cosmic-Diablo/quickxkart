import ExcelJS from 'exceljs';
import { parse as csvParse } from 'csv-parse/sync';
import { prisma } from '../../config/db.js';
import { env } from '../../config/env.js';
import { AppError } from '../../middleware/errorHandler.js';
import { generateProductSlug } from '../../utils/slugify.js';
import { logger } from '../../config/logger.js';
import { importRowSchema, type ImportRow } from './import.schema.js';
import type { Size, Gender, GstRate } from '@prisma/client';

interface RawRow {
  raw: Record<string, unknown>;
  rowNumber: number;
}

function lowercaseKeys(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(obj)) {
    if (k === '__proto__' || k === 'prototype' || k === 'constructor') continue;
    const cleaned = k.toLowerCase().replace(/\s+/g, '');
    out[cleaned] = obj[k];
  }
  return out;
}

async function parseXlsxBuffer(buf: Buffer): Promise<RawRow[]> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf as unknown as ArrayBuffer);
  const ws = wb.worksheets[0];
  if (!ws) throw new AppError(400, 'INVALID_FILE', 'Spreadsheet has no worksheets');

  // First non-empty row → headers
  const headerRow = ws.getRow(1);
  const headers: string[] = [];
  headerRow.eachCell({ includeEmpty: false }, (cell, col) => {
    headers[col - 1] = String(cell.value ?? '').toLowerCase().replace(/\s+/g, '');
  });

  const rows: RawRow[] = [];
  ws.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    if (rowNumber === 1) return;
    const obj: Record<string, unknown> = {};
    row.eachCell({ includeEmpty: false }, (cell, col) => {
      const key = headers[col - 1];
      if (!key) return;
      // Read raw cell value; for hyperlinks/objects fall back to text
      let value: unknown = cell.value;
      if (value && typeof value === 'object') {
        // ExcelJS rich text / hyperlink shape
        if ('text' in (value as object)) value = (value as { text: string }).text;
        else if ('hyperlink' in (value as object))
          value = (value as { text?: string; hyperlink: string }).text ?? (value as { hyperlink: string }).hyperlink;
        else if ('result' in (value as object)) value = (value as { result: unknown }).result;
      }
      obj[key] = value;
    });
    if (Object.keys(obj).length > 0) {
      rows.push({ raw: obj, rowNumber });
    }
  });
  return rows;
}

function parseCsvBuffer(buf: Buffer): RawRow[] {
  const records = csvParse(buf, {
    columns: (header: string[]) => header.map((h) => h.toLowerCase().replace(/\s+/g, '')),
    skip_empty_lines: true,
    trim: true,
    bom: true,
  }) as Array<Record<string, unknown>>;

  return records.map((rec, idx) => ({
    raw: lowercaseKeys(rec),
    rowNumber: idx + 2, // +2 because row 1 is the header in source
  }));
}

function gstRateFor(value: ImportRow['gstrate']): GstRate {
  const s = String(value).toLowerCase();
  if (s === '5' || s === 'rate_5' || s === 'five') return 'RATE_5';
  return 'RATE_12';
}

/**
 * Run an import job: parse the file, validate every row, and per-row upsert
 * Product + ProductVariant. One bad row never rolls back the others.
 */
export async function runImportJob(params: {
  buffer: Buffer;
  filename: string;
  adminId: number;
}) {
  const ext = params.filename.toLowerCase().split('.').pop();
  let rawRows: RawRow[] = [];

  if (ext === 'xlsx') {
    rawRows = await parseXlsxBuffer(params.buffer);
  } else if (ext === 'csv') {
    rawRows = parseCsvBuffer(params.buffer);
  } else {
    throw new AppError(400, 'INVALID_FILE', 'Only .xlsx and .csv are supported');
  }

  if (rawRows.length === 0) {
    throw new AppError(400, 'INVALID_FILE', 'File contains no data rows');
  }
  if (rawRows.length > env.MAX_IMPORT_ROWS) {
    throw new AppError(
      400,
      'TOO_MANY_ROWS',
      `Maximum ${env.MAX_IMPORT_ROWS} rows allowed (got ${rawRows.length})`,
    );
  }

  const job = await prisma.importJob.create({
    data: {
      createdById: params.adminId,
      filename: params.filename,
      totalRows: rawRows.length,
      status: 'PROCESSING',
    },
  });

  let successCount = 0;
  let errorCount = 0;
  const errorSummary: Array<{ rowNumber: number; sku?: string; error: string }> = [];

  for (const { raw, rowNumber } of rawRows) {
    let sku = '';
    try {
      const parseResult = importRowSchema.safeParse(raw);
      if (!parseResult.success) {
        const issues = parseResult.error.issues
          .map((i) => `${i.path.join('.')}: ${i.message}`)
          .join('; ');
        throw new Error(`Validation failed: ${issues}`);
      }
      const data = parseResult.data;
      sku = data.sku;

      const productId = await prisma.$transaction(async (tx) => {
        const category = await tx.category.findUnique({ where: { slug: data.categoryslug } });
        if (!category) {
          throw new Error(`Category slug not found: ${data.categoryslug}`);
        }

        const basePricePaise = Math.round(data.basepricerupees * 100);
        const discountedPaise =
          data.discountedpricerupees != null
            ? Math.round(Number(data.discountedpricerupees) * 100)
            : null;
        const additionalPaise = Math.round(data.additionalpricerupees * 100);

        const existingVariant = await tx.productVariant.findUnique({ where: { sku: data.sku } });

        let productIdLocal: number;
        if (existingVariant) {
          productIdLocal = existingVariant.productId;
          // Update product
          await tx.product.update({
            where: { id: productIdLocal },
            data: {
              name: data.name,
              description: data.description ?? '',
              brand: data.brand ?? null,
              categoryId: category.id,
              basePrice: basePricePaise,
              discountedPrice: discountedPaise,
              gstRate: gstRateFor(data.gstrate),
              gender: data.gender as Gender,
              material: data.material ?? null,
              fabric: data.fabric ?? null,
              tags: data.tags ?? null,
              isFeatured: data.isfeatured,
            },
          });
          // Update variant
          await tx.productVariant.update({
            where: { sku: data.sku },
            data: {
              size: data.size as Size,
              color: data.color,
              colorHex: data.colorhex ?? null,
              stock: data.stock,
              additionalPrice: additionalPaise,
              status: data.stock > 0 ? 'ACTIVE' : 'OUT_OF_STOCK',
            },
          });
        } else {
          // Create product + variant
          const slug = await generateProductSlug(data.name);
          const product = await tx.product.create({
            data: {
              slug,
              name: data.name,
              description: data.description ?? '',
              brand: data.brand ?? null,
              categoryId: category.id,
              basePrice: basePricePaise,
              discountedPrice: discountedPaise,
              gstRate: gstRateFor(data.gstrate),
              gender: data.gender as Gender,
              material: data.material ?? null,
              fabric: data.fabric ?? null,
              tags: data.tags ?? null,
              isFeatured: data.isfeatured,
            },
          });
          productIdLocal = product.id;

          await tx.productVariant.create({
            data: {
              productId: product.id,
              sku: data.sku,
              size: data.size as Size,
              color: data.color,
              colorHex: data.colorhex ?? null,
              stock: data.stock,
              additionalPrice: additionalPaise,
              status: data.stock > 0 ? 'ACTIVE' : 'OUT_OF_STOCK',
            },
          });

          // Insert images (only on create — we don't replace images on update)
          const imageUrls = [
            data.imageurl1,
            data.imageurl2,
            data.imageurl3,
            data.imageurl4,
            data.imageurl5,
          ].filter((u): u is string => !!u);
          if (imageUrls.length > 0) {
            await tx.productImage.createMany({
              data: imageUrls.map((url, idx) => ({
                productId: product.id,
                url,
                cloudinaryId: '', // imported via URL, not Cloudinary upload
                isPrimary: idx === 0,
                sortOrder: idx,
              })),
            });
          }
        }

        return productIdLocal;
      });

      await prisma.importJobItem.create({
        data: {
          jobId: job.id,
          productId,
          rowNumber,
          sku,
          status: 'CREATED', // create-or-update both reported as CREATED for simplicity
        },
      });
      successCount++;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      errorCount++;
      errorSummary.push({ rowNumber, sku, error: msg });
      try {
        await prisma.importJobItem.create({
          data: {
            jobId: job.id,
            rowNumber,
            sku: sku || `(row ${rowNumber})`,
            status: 'FAILED',
            error: msg.slice(0, 1000),
          },
        });
      } catch (logErr) {
        logger.error('import_item_log_failed', { jobId: job.id, rowNumber, logErr });
      }
    }
  }

  const finalStatus =
    errorCount === 0 ? 'COMPLETED' : successCount === 0 ? 'FAILED' : 'COMPLETED';
  const updated = await prisma.importJob.update({
    where: { id: job.id },
    data: {
      successCount,
      errorCount,
      status: finalStatus,
      errors: errorSummary.length > 0 ? (errorSummary as object) : undefined,
      completedAt: new Date(),
    },
  });

  return updated;
}

export async function listImportJobs(adminId: number, page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  const [jobs, total] = await Promise.all([
    prisma.importJob.findMany({
      where: { createdById: adminId },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.importJob.count({ where: { createdById: adminId } }),
  ]);
  return { jobs, total, page, limit };
}

export async function getImportJob(jobId: number) {
  const job = await prisma.importJob.findUnique({
    where: { id: jobId },
    include: { items: { orderBy: { rowNumber: 'asc' } } },
  });
  if (!job) throw new AppError(404, 'NOT_FOUND', 'Import job not found');
  return job;
}
