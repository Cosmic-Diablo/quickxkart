import { prisma } from '../config/db.js';
import { logger } from '../config/logger.js';

interface StatisticsRow {
  INDEX_NAME: string;
  INDEX_TYPE: string;
}

/**
 * Verify the FULLTEXT index on Product exists. The index is created out-of-band
 * via prisma/migrations/fulltext_index.sql; if a developer runs `prisma migrate
 * reset` and forgets to re-apply that file, search silently degrades to LIKE
 * scans across 100k+ rows. Log a loud warning so it isn't missed.
 */
export async function verifyFullTextIndex(): Promise<void> {
  try {
    const rows = await prisma.$queryRaw<StatisticsRow[]>`
      SELECT INDEX_NAME, INDEX_TYPE
      FROM information_schema.STATISTICS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'Product'
        AND INDEX_NAME = 'product_search_idx'
      LIMIT 1
    `;

    if (rows.length === 0) {
      logger.warn('fulltext_index_missing', {
        table: 'Product',
        index: 'product_search_idx',
        hint: 'Run: mysql ... < prisma/migrations/fulltext_index.sql',
        impact: 'Product search will fall back to slow LIKE scans',
      });
      return;
    }

    const row = rows[0]!;
    if (row.INDEX_TYPE !== 'FULLTEXT') {
      logger.warn('fulltext_index_wrong_type', {
        table: 'Product',
        index: row.INDEX_NAME,
        actualType: row.INDEX_TYPE,
        expectedType: 'FULLTEXT',
      });
      return;
    }

    logger.info('fulltext_index_ok', { table: 'Product', index: row.INDEX_NAME });
  } catch (err) {
    logger.warn('fulltext_index_check_failed', {
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

/**
 * Verify payment provider env is consistent with the configured provider.
 * Fails loudly at startup rather than at first checkout attempt.
 */
export function verifyPaymentConfig(): void {
  const provider = process.env['PAYMENT_PROVIDER'] ?? 'razorpay';
  if (provider === 'razorpay') {
    const missing: string[] = [];
    if (!process.env['RAZORPAY_KEY_ID']) missing.push('RAZORPAY_KEY_ID');
    if (!process.env['RAZORPAY_KEY_SECRET']) missing.push('RAZORPAY_KEY_SECRET');
    if (!process.env['RAZORPAY_WEBHOOK_SECRET']) missing.push('RAZORPAY_WEBHOOK_SECRET');
    if (missing.length > 0) {
      logger.warn('razorpay_config_missing', {
        missing,
        impact: 'Online payments will fail until these are set',
      });
    }
  }
}

/**
 * Run all startup sanity checks. Non-fatal — logs warnings only.
 */
export async function runStartupChecks(): Promise<void> {
  verifyPaymentConfig();
  await verifyFullTextIndex();
}
