import { prisma } from '../config/db.js';
import { Prisma } from '@prisma/client';
import { buildPaginationMeta } from '../utils/pagination.js';

/**
 * Product search.
 *
 * Primary path: MySQL FULLTEXT index (`product_search_idx` on
 * name/description/brand/tags) via MATCH … AGAINST in BOOLEAN MODE — fast and
 * relevance-ranked for large catalogs. The matched IDs are then hydrated into
 * full product objects (primary image + category + variant count) so the
 * storefront renders the *same* card shape as the listing/category pages.
 *
 * Fallback: if FULLTEXT is unavailable for any reason (index missing, engine
 * difference, etc.) we fall back to a LIKE search so search degrades gracefully
 * instead of returning a 500.
 *
 * NOTE: the underlying table is `product` (lowercase — see `@@map("product")`
 * in schema.prisma). On case-sensitive MySQL/MariaDB (Linux) the raw SQL MUST
 * use the exact lowercase name; `FROM Product` throws "table doesn't exist".
 */
export async function searchProducts(
  query: string,
  page = 1,
  limit = 20,
) {
  const offset = (page - 1) * limit;

  // Sanitize the query — remove characters that could break BOOLEAN MODE.
  const sanitized = query.replace(/[+\-<>()~*"@]/g, ' ').trim();
  if (!sanitized) {
    return { results: [], pagination: buildPaginationMeta(0, page, limit) };
  }

  const terms = sanitized.split(/\s+/).filter(Boolean);

  // ── 1. Resolve matching product IDs (ranked) ──────────────────────────────
  let orderedIds: number[] = [];
  let total = 0;

  try {
    // + prefix on each word → AND matching; trailing * → prefix matching.
    const booleanQuery = terms.map((word) => `+${word}*`).join(' ');

    const [rows, countResult] = await Promise.all([
      prisma.$queryRaw<Array<{ id: number; score: number }>>(Prisma.sql`
        SELECT id,
               MATCH(name, description, brand, tags) AGAINST(${booleanQuery} IN BOOLEAN MODE) AS score
        FROM product
        WHERE MATCH(name, description, brand, tags) AGAINST(${booleanQuery} IN BOOLEAN MODE)
          AND isActive = true AND isDeleted = false
        ORDER BY score DESC
        LIMIT ${limit} OFFSET ${offset}
      `),
      prisma.$queryRaw<[{ total: bigint }]>(Prisma.sql`
        SELECT COUNT(*) as total FROM product
        WHERE MATCH(name, description, brand, tags) AGAINST(${booleanQuery} IN BOOLEAN MODE)
          AND isActive = true AND isDeleted = false
      `),
    ]);

    orderedIds = rows.map((r) => r.id);
    total = Number(countResult[0]?.total ?? 0);
  } catch {
    // FULLTEXT unavailable — fall back to a LIKE search across the same columns.
    const where: Prisma.ProductWhereInput = {
      isActive: true,
      isDeleted: false,
      AND: terms.map((t) => ({
        OR: [
          { name: { contains: t } },
          { brand: { contains: t } },
          { tags: { contains: t } },
          { description: { contains: t } },
        ],
      })),
    };

    const [rows, count] = await Promise.all([
      prisma.product.findMany({
        where,
        select: { id: true },
        orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
        skip: offset,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    orderedIds = rows.map((r) => r.id);
    total = count;
  }

  if (orderedIds.length === 0) {
    return { results: [], pagination: buildPaginationMeta(total, page, limit) };
  }

  // ── 2. Hydrate full products (same shape as the listing) + restore order ──
  const products = await prisma.product.findMany({
    where: { id: { in: orderedIds } },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: {
        where: { isPrimary: true },
        take: 1,
        select: { url: true, altText: true },
      },
      _count: { select: { variants: true } },
    },
  });

  const byId = new Map(products.map((p) => [p.id, p]));
  const results = orderedIds
    .map((id) => byId.get(id))
    .filter((p): p is (typeof products)[number] => p !== undefined);

  return {
    results,
    pagination: buildPaginationMeta(total, page, limit),
  };
}
