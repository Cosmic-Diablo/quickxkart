import { z } from 'zod';

/**
 * Zod schema for ONE row of the product import file.
 *
 * Column names are case-insensitive — the parser lowercases keys before validation.
 */

const truthy = ['true', '1', 'yes', 'y', 't'];
const boolFromString = z.union([z.boolean(), z.string()]).transform((v) =>
  typeof v === 'boolean' ? v : truthy.includes(String(v).toLowerCase()),
);

const numericString = z
  .union([z.number(), z.string()])
  .transform((v) => (typeof v === 'number' ? v : parseFloat(String(v).trim())));

export const importRowSchema = z.object({
  sku: z.string().min(1).max(64).transform((v) => v.trim()),
  name: z.string().min(1).max(255).transform((v) => v.trim()),
  description: z.string().max(5000).optional().nullable(),
  brand: z.string().max(100).optional().nullable(),
  categoryslug: z.string().min(1).max(100).transform((v) => v.trim().toLowerCase()),
  basepricerupees: numericString.pipe(z.number().nonnegative().max(10_000_000)),
  discountedpricerupees: numericString.optional().nullable(),
  gstrate: z
    .union([z.string(), z.number()])
    .transform((v) => String(v).trim().toLowerCase())
    .pipe(z.enum(['5', '12', 'rate_5', 'rate_12', 'five', 'twelve'])),
  gender: z
    .union([z.string()])
    .transform((v) => String(v).trim().toUpperCase())
    .pipe(z.enum(['MALE', 'FEMALE', 'UNISEX', 'KIDS'])),
  material: z.string().max(100).optional().nullable(),
  fabric: z.string().max(100).optional().nullable(),
  size: z
    .union([z.string()])
    .transform((v) => String(v).trim().toUpperCase().replace(/\s+/g, '_'))
    .pipe(z.enum(['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'FREE_SIZE'])),
  color: z.string().min(1).max(50).transform((v) => v.trim()),
  colorhex: z
    .string()
    .regex(/^#?[0-9a-f]{6}$/i, 'Invalid hex color')
    .optional()
    .nullable(),
  stock: numericString.pipe(z.number().int().min(0).max(1_000_000)),
  additionalpricerupees: numericString.default(0).pipe(z.number().min(0)),
  imageurl1: z.string().url().optional().nullable(),
  imageurl2: z.string().url().optional().nullable(),
  imageurl3: z.string().url().optional().nullable(),
  imageurl4: z.string().url().optional().nullable(),
  imageurl5: z.string().url().optional().nullable(),
  isfeatured: boolFromString.optional().default(false),
  tags: z.string().max(500).optional().nullable(),
});

export type ImportRow = z.infer<typeof importRowSchema>;

export const jobIdParamSchema = z.object({
  id: z.string().transform(Number).pipe(z.number().int().positive()),
});
