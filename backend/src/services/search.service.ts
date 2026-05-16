import { prisma } from '../config/db.js';
import { Prisma } from '@prisma/client';
import { buildPaginationMeta } from '../utils/pagination.js';

/**
 * Full-text product search using MySQL FULLTEXT index.
 * Uses MATCH ... AGAINST in BOOLEAN MODE for 100k+ catalog performance.
 *
 * Requires the FULLTEXT index to be applied via:
 *   ALTER TABLE Product ADD FULLTEXT INDEX product_search_idx (name, description, brand, tags);
 */
export async function searchProducts(
  query: string,
  page = 1,
  limit = 20,
) {
  const offset = (page - 1) * limit;

  // Sanitize the query — remove characters that could break BOOLEAN MODE
  const sanitized = query.replace(/[+\-<>()~*"@]/g, ' ').trim();

  if (!sanitized) {
    return {
      results: [],
      pagination: buildPaginationMeta(0, page, limit),
    };
  }

  // Add + prefix to each word for AND matching in BOOLEAN MODE
  const booleanQuery = sanitized
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => `+${word}*`)
    .join(' ');

  const [results, countResult] = await Promise.all([
    prisma.$queryRaw<
      Array<{
        id: number;
        name: string;
        slug: string;
        basePrice: number;
        discountedPrice: number | null;
        isFeatured: boolean;
        score: number;
      }>
    >(Prisma.sql`
      SELECT id, name, slug, basePrice, discountedPrice, isFeatured,
             MATCH(name, description, brand, tags) AGAINST(${booleanQuery} IN BOOLEAN MODE) AS score
      FROM Product
      WHERE MATCH(name, description, brand, tags) AGAINST(${booleanQuery} IN BOOLEAN MODE)
        AND isActive = true AND isDeleted = false
      ORDER BY score DESC
      LIMIT ${limit} OFFSET ${offset}
    `),
    prisma.$queryRaw<[{ total: bigint }]>(Prisma.sql`
      SELECT COUNT(*) as total FROM Product
      WHERE MATCH(name, description, brand, tags) AGAINST(${booleanQuery} IN BOOLEAN MODE)
        AND isActive = true AND isDeleted = false
    `),
  ]);

  const total = Number(countResult[0]?.total ?? 0);

  return {
    results,
    pagination: buildPaginationMeta(total, page, limit),
  };
}
