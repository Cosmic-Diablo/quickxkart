import { z } from 'zod';
import 'dotenv/config';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  PORT: z
    .string()
    .default('5000')
    .transform((v) => parseInt(v, 10)),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

  CLIENT_URL: z.string().min(1),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),

  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: z.string().min(1),

  SENTRY_DSN: z.string().optional(),

  // Google Sign-In — the OAuth *Client ID* is public (it ships in the frontend
  // bundle), so a committed default is safe; override via env if it ever rotates.
  GOOGLE_CLIENT_ID: z
    .string()
    .default('46829730059-rq20ltf1a9f4e10gk6ser7k5519t7up1.apps.googleusercontent.com'),

  // Email — log-only when EMAIL_LOG_ONLY=true (dev default).
  // SMTP_* required only if EMAIL_LOG_ONLY is false.
  EMAIL_LOG_ONLY: z
    .string()
    .default('true')
    .transform((v) => v.toLowerCase() === 'true'),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z
    .string()
    .default('587')
    .transform((v) => parseInt(v, 10)),
  SMTP_SECURE: z
    .string()
    .default('false')
    .transform((v) => v.toLowerCase() === 'true'),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  SMTP_FROM: z.string().default('QuickXKart <noreply@quickxkart.com>'),

  // Razorpay — required only when PAYMENT_PROVIDER=razorpay
  PAYMENT_PROVIDER: z.enum(['razorpay', 'cod']).default('razorpay'),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),

  // Operational limits
  MAX_IMPORT_ROWS: z
    .string()
    .default('5000')
    .transform((v) => parseInt(v, 10)),
  MAX_FILE_SIZE_MB: z
    .string()
    .default('10')
    .transform((v) => parseInt(v, 10)),
  LOW_STOCK_THRESHOLD: z
    .string()
    .default('10')
    .transform((v) => parseInt(v, 10)),
  ADMIN_LOW_STOCK_EMAIL: z.string().email().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1); // Crash immediately — never run with bad config
}

export const env = parsed.data;
