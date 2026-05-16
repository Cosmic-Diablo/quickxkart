import { z } from 'zod';

export const createOrderSchema = z.object({
  orderId: z.number().int().positive(),
});

export const verifyPaymentSchema = z.object({
  orderId: z.number().int().positive(),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export const orderIdParamSchema = z.object({
  orderId: z.string().transform(Number).pipe(z.number().int().positive()),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>;
