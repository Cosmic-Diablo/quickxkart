import { z } from 'zod';

export const createOrderSchema = z.object({
  addressId: z.number().int().positive('Address ID is required'),
  notes: z.string().max(500).optional().nullable(),
  couponCode: z.string().max(32).optional().nullable(),
  paymentProvider: z.enum(['RAZORPAY', 'COD']).default('RAZORPAY'),
});

export const cancelOrderSchema = z.object({
  reason: z.string().max(500).optional().nullable(),
});

export const orderIdParamSchema = z.object({
  id: z.string().transform(Number).pipe(z.number().int().positive()),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
