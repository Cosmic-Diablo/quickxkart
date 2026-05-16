import { z } from 'zod';

export const toggleWishlistSchema = z.object({
  productId: z.number().int().positive(),
});

export const moveToCartSchema = z.object({
  productId: z.number().int().positive(),
  variantId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(20).default(1),
});

export const productIdParamSchema = z.object({
  productId: z.string().transform(Number).pipe(z.number().int().positive()),
});

export type ToggleWishlistInput = z.infer<typeof toggleWishlistSchema>;
export type MoveToCartInput = z.infer<typeof moveToCartSchema>;
