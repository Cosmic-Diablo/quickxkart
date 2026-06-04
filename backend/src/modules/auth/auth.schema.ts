import { z } from 'zod';

const passwordPolicy = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must not exceed 128 characters')
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Password must contain at least one lowercase letter, one uppercase letter, and one number',
  );

const emailField = z.string().email('Invalid email address').toLowerCase().trim();

export const registerSchema = z.object({
  email: emailField,
  password: passwordPolicy,
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters')
    .trim(),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Invalid Indian mobile number')
    .optional(),
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Password is required'),
});

export const verifyEmailSchema = z.object({
  // Opaque, single-use email-verification token delivered via the magic link.
  // 32 random bytes => 64 hex chars; bounded to reject obviously bad input.
  token: z
    .string()
    .trim()
    .regex(/^[a-f0-9]{32,128}$/i, 'Invalid verification token'),
});

export const resendVerificationSchema = z.object({
  email: emailField,
});

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export const googleLoginSchema = z.object({
  // The Google ID token (a JWT) returned by Google Identity Services.
  credential: z.string().min(10, 'Missing Google credential'),
});

export const resetPasswordSchema = z.object({
  // Opaque, single-use token delivered via the password-reset magic link.
  token: z
    .string()
    .trim()
    .regex(/^[a-f0-9]{32,128}$/i, 'Invalid reset token'),
  newPassword: passwordPolicy,
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type GoogleLoginInput = z.infer<typeof googleLoginSchema>;
