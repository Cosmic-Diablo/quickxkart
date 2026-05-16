/**
 * Generate a sample products XLSX (using the same template generator the
 * /admin/import/template endpoint serves) and write it to disk so the admin
 * can test the bulk-import endpoint locally.
 *
 * Usage:
 *   npm run import:sample            # writes ./sample-products.xlsx
 *   npm run import:sample -- ./out.xlsx
 */
import 'dotenv/config';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { buildImportTemplateBuffer } from '../src/modules/import/import.template.js';
import { logger } from '../src/config/logger.js';

async function main() {
  const outPath = resolve(process.argv[2] ?? './sample-products.xlsx');
  const buf = await buildImportTemplateBuffer();
  await writeFile(outPath, buf);
  logger.info('import_sample_written', { path: outPath, bytes: buf.length });
}

main().catch((err) => {
  logger.error('import_sample_failed', { error: err instanceof Error ? err.message : String(err) });
  process.exit(1);
});
