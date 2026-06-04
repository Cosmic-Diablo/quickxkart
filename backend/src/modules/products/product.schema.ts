import { z } from 'zod';

// ── Product Create/Update Schemas ───────────────────────────────────────────

export const createProductSchema = z.object({
  name: z.string().min(2).max(255).trim(),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  brand: z.string().max(100).trim().optional().nullable(),
  categoryId: z.number().int().positive(),
  basePrice: z.number().int().positive('Base price must be a positive integer (paise)'),
  discountedPrice: z.number().int().positive().optional().nullable(),
  gstRate: z.enum(['RATE_5', 'RATE_12']).optional(),
  fabric: z.string().max(100).trim().optional().nullable(),
  careInstructions: z.string().optional().nullable(),
  tags: z.string().optional().nullable(), // JSON array as string
  isActive: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
});

export const updateProductSchema = createProductSchema.partial();

// ── List Query Schema ───────────────────────────────────────────────────────

export const productListQuerySchema = z.object({
  page: z.string().default('1').transform(Number).pipe(z.number().int().positive()),
  limit: z.string().default('20').transform(Number).pipe(z.number().int().min(1).max(100)),
  categoryId: z.string().transform(Number).pipe(z.number().int().positive()).optional(),
  minPrice: z.string().transform(Number).pipe(z.number().int().min(0)).optional(),
  maxPrice: z.string().transform(Number).pipe(z.number().int().positive()).optional(),
  size: z.string().optional(),
  color: z.string().optional(),
  sort: z.enum(['price_asc', 'price_desc', 'newest', 'featured']).optional().default('newest'),
  brand: z.string().optional(),
  // Optional keyword refinement, applied WITHIN the category scope. Powers the
  // curated apparel subcategories (e.g. /category/men?q=hoodie). Matched against
  // name/tags/description so a flat category can be browsed by sub-segment
  // without needing dedicated child-category rows.
  q: z.string().trim().min(1).max(100).optional(),
});

export const searchQuerySchema = z.object({
  q: z.string().min(1, 'Search query is required').max(200),
  page: z.string().default('1').transform(Number).pipe(z.number().int().positive()),
  limit: z.string().default('20').transform(Number).pipe(z.number().int().min(1).max(100)),
});

export const productIdParamSchema = z.object({
  id: z.string().transform(Number).pipe(z.number().int().positive()),
});

export const productSlugParamSchema = z.object({
  slug: z.string().min(1),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductListQuery = z.infer<typeof productListQuerySchema>;
