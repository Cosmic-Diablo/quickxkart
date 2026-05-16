import { z } from 'zod';

export const createReviewSchema = z.object({
  orderItemId: z.number().int().positive(),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(120).optional().nullable(),
  comment: z.string().max(2000).optional().nullable(),
  imageUrls: z.array(z.string().url()).max(3).optional(),
  imagePublicIds: z.array(z.string().min(1).max(255)).max(3).optional(),
});

export const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  title: z.string().max(120).optional().nullable(),
  comment: z.string().max(2000).optional().nullable(),
});

export const moderateReviewSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
});

export const idParamSchema = z.object({
  id: z.string().transform(Number).pipe(z.number().int().positive()),
});

export const productIdParamSchema = z.object({
  productId: z.string().transform(Number).pipe(z.number().int().positive()),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
export type ModerateReviewInput = z.infer<typeof moderateReviewSchema>;
