import { z } from 'zod';

/**
 * Pagination query schema — validates and coerces page/limit from query strings.
 */
export const paginationSchema = z.object({
  page: z
    .string()
    .default('1')
    .transform(Number)
    .pipe(z.number().int().positive()),
  limit: z
    .string()
    .default('20')
    .transform(Number)
    .pipe(z.number().int().min(1).max(100)),
});

export type PaginationQuery = z.infer<typeof paginationSchema>;

/**
 * Converts page/limit into Prisma-compatible skip/take values.
 */
export function getPaginationParams(query: PaginationQuery) {
  return {
    skip: (query.page - 1) * query.limit,
    take: query.limit,
  };
}

/**
 * Builds standard pagination metadata for API responses.
 */
export function buildPaginationMeta(
  total: number,
  page: number,
  limit: number,
) {
  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}
