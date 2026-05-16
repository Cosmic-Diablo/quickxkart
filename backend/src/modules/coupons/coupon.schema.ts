import { z } from 'zod';

const couponCode = z
  .string()
  .min(3)
  .max(32)
  .regex(/^[A-Z0-9_-]+$/i, 'Coupon code must be alphanumeric (with - or _)')
  .transform((v) => v.toUpperCase().trim());

const couponBaseSchema = z.object({
  code: couponCode,
  type: z.enum(['PERCENTAGE', 'FLAT', 'FREE_SHIPPING']),
  value: z.number().int().min(0),
  minOrderValue: z.number().int().min(0).default(0),
  maxDiscount: z.number().int().min(0).optional().nullable(),
  usageLimit: z.number().int().min(1).optional().nullable(),
  perUserLimit: z.number().int().min(1).default(1),
  validFrom: z.coerce.date(),
  validUntil: z.coerce.date(),
  isActive: z.boolean().default(true),
  description: z.string().max(500).optional().nullable(),
  categoryIds: z.array(z.number().int().positive()).optional(),
});

export const createCouponSchema = couponBaseSchema
  .refine((d) => d.validUntil > d.validFrom, {
    message: 'validUntil must be after validFrom',
    path: ['validUntil'],
  })
  .refine(
    (d) =>
      d.type !== 'PERCENTAGE' || (d.value >= 1 && d.value <= 100),
    { message: 'PERCENTAGE coupons require value between 1 and 100', path: ['value'] },
  );

export const updateCouponSchema = couponBaseSchema.partial();

export const validateCouponSchema = z.object({
  code: couponCode,
});

export const idParamSchema = z.object({
  id: z.string().transform(Number).pipe(z.number().int().positive()),
});

export type CreateCouponInput = z.infer<typeof createCouponSchema>;
export type UpdateCouponInput = z.infer<typeof updateCouponSchema>;
export type ValidateCouponInput = z.infer<typeof validateCouponSchema>;
