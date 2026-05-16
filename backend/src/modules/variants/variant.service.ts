import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import { env } from '../../config/env.js';
import { emailService } from '../../services/email/email.service.js';

// ── Create Variant ──────────────────────────────────────────────────────────

export async function createVariant(data: {
  productId: number;
  sku: string;
  size: string;
  color: string;
  colorHex?: string | null;
  stock?: number;
  weight?: number | null;
  additionalPrice?: number;
}) {
  // Verify product exists and isn't deleted
  const product = await prisma.product.findUnique({ where: { id: data.productId } });
  if (!product || product.isDeleted) {
    throw new AppError(404, 'NOT_FOUND', 'Product not found');
  }

  return prisma.productVariant.create({
    data: {
      productId: data.productId,
      sku: data.sku.toUpperCase(),
      size: data.size as never,
      color: data.color,
      colorHex: data.colorHex ?? null,
      stock: data.stock ?? 0,
      weight: data.weight ?? null,
      additionalPrice: data.additionalPrice ?? 0,
      status: (data.stock ?? 0) > 0 ? 'ACTIVE' : 'OUT_OF_STOCK',
    },
  });
}

// ── Update Variant ──────────────────────────────────────────────────────────

export async function updateVariant(
  variantId: number,
  data: {
    sku?: string;
    size?: string;
    color?: string;
    colorHex?: string | null;
    stock?: number;
    weight?: number | null;
    additionalPrice?: number;
    status?: string;
  },
) {
  const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
  if (!variant) {
    throw new AppError(404, 'NOT_FOUND', 'Variant not found');
  }

  // Auto-update status based on stock
  let status = data.status ?? variant.status;
  if (data.stock !== undefined) {
    status = data.stock === 0 ? 'OUT_OF_STOCK' : 'ACTIVE';
  }

  return prisma.productVariant.update({
    where: { id: variantId },
    data: {
      ...(data.sku && { sku: data.sku.toUpperCase() }),
      ...(data.size && { size: data.size as never }),
      ...(data.color && { color: data.color }),
      ...(data.colorHex !== undefined && { colorHex: data.colorHex }),
      ...(data.stock !== undefined && { stock: data.stock }),
      ...(data.weight !== undefined && { weight: data.weight }),
      ...(data.additionalPrice !== undefined && { additionalPrice: data.additionalPrice }),
      status: status as never,
    },
  });
}

// ── Adjust Stock (admin) ────────────────────────────────────────────────────

/**
 * Apply a delta to a variant's stock atomically. Negative delta deducts.
 * Rejects if the resulting stock would go below zero. Fires a low-stock
 * alert email after commit if the new stock falls below the configured
 * threshold and an alert recipient is configured.
 */
export async function adjustStock(
  variantId: number,
  delta: number,
  _reason: string | null,
) {
  if (!Number.isInteger(delta) || delta === 0) {
    throw new AppError(400, 'INVALID_REQUEST', 'Delta must be a non-zero integer');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const variant = await tx.productVariant.findUnique({
      where: { id: variantId },
      include: { product: { select: { name: true } } },
    });
    if (!variant) throw new AppError(404, 'NOT_FOUND', 'Variant not found');

    const newStock = variant.stock + delta;
    if (newStock < 0) {
      throw new AppError(
        400,
        'INVALID_REQUEST',
        `Stock cannot go below zero (current: ${variant.stock}, delta: ${delta})`,
      );
    }

    const newStatus =
      variant.status === 'DISCONTINUED'
        ? 'DISCONTINUED'
        : newStock === 0
          ? 'OUT_OF_STOCK'
          : 'ACTIVE';

    return tx.productVariant.update({
      where: { id: variantId },
      data: { stock: newStock, status: newStatus },
      include: { product: { select: { name: true } } },
    });
  });

  if (
    env.ADMIN_LOW_STOCK_EMAIL &&
    updated.stock < env.LOW_STOCK_THRESHOLD &&
    updated.status !== 'DISCONTINUED'
  ) {
    emailService.sendLowStockAlert(env.ADMIN_LOW_STOCK_EMAIL, {
      productName: updated.product.name,
      variantSku: updated.sku,
      size: updated.size,
      color: updated.color,
      currentStock: updated.stock,
      threshold: env.LOW_STOCK_THRESHOLD,
    });
  }

  return updated;
}

// ── Delete Variant ──────────────────────────────────────────────────────────

export async function deleteVariant(variantId: number) {
  const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
  if (!variant) {
    throw new AppError(404, 'NOT_FOUND', 'Variant not found');
  }

  // Mark as discontinued instead of hard delete
  return prisma.productVariant.update({
    where: { id: variantId },
    data: { status: 'DISCONTINUED' },
  });
}
