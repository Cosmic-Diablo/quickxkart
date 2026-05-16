import { z } from 'zod';

// ── Profile Update ──────────────────────────────────────────────────────────

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).trim().optional(),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Invalid Indian mobile number')
    .optional()
    .nullable(),
});

// ── Address Schemas ─────────────────────────────────────────────────────────

export const createAddressSchema = z.object({
  label: z.string().min(1).max(50).trim().optional().nullable(),
  type: z.enum(['HOME', 'OFFICE', 'OTHER']).optional().default('HOME'),
  fullName: z.string().min(2, 'Full name is required').max(100).trim(),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Invalid Indian mobile number'),
  line1: z.string().min(1, 'Address line 1 is required').max(255).trim(),
  line2: z.string().max(255).trim().optional().nullable(),
  city: z.string().min(1, 'City is required').max(100).trim(),
  state: z.string().min(1, 'State is required').max(100).trim(),
  pincode: z
    .string()
    .regex(/^\d{6}$/, 'Pincode must be exactly 6 digits'),
  isDefault: z.boolean().optional().default(false),
});

export const updateAddressSchema = createAddressSchema.partial();

export const addressIdParamSchema = z.object({
  id: z.string().transform(Number).pipe(z.number().int().positive()),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type CreateAddressInput = z.infer<typeof createAddressSchema>;
export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;
