import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import * as Sentry from '@sentry/node';
import { env } from './config/env.js';
import { prisma } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
// Logger used via middleware and server.ts

// ── Route Imports ───────────────────────────────────────────────────────────
import { authRoutes } from './modules/auth/auth.routes.js';
import { userRoutes } from './modules/users/user.routes.js';
import { productRoutes } from './modules/products/product.routes.js';
import { categoryRoutes } from './modules/categories/category.routes.js';
import { variantRoutes } from './modules/variants/variant.routes.js';
import { cartRoutes } from './modules/cart/cart.routes.js';
import { orderRoutes } from './modules/orders/order.routes.js';
import { mediaRoutes } from './modules/media/media.routes.js';
import { adminRoutes } from './modules/admin/admin.routes.js';
import { paymentRoutes } from './modules/payments/payment.routes.js';
import { webhookRoutes } from './modules/webhooks/razorpay.routes.js';
import { couponRoutes } from './modules/coupons/coupon.routes.js';
import { reviewRoutes } from './modules/reviews/review.routes.js';
import { wishlistRoutes } from './modules/wishlist/wishlist.routes.js';
import { bootstrapPaymentProviders } from './services/payment/index.js';

// Register payment providers once at app construction time
bootstrapPaymentProviders();

// ── Create Express App ──────────────────────────────────────────────────────

const app = express();

// ── 1. Sentry (must be first) ───────────────────────────────────────────────
if (env.SENTRY_DSN) {
  Sentry.init({
    dsn: env.SENTRY_DSN,
    environment: env.NODE_ENV,
    tracesSampleRate: env.NODE_ENV === 'production' ? 0.1 : 1.0,
    // Scrub sensitive data
    beforeSend(event) {
      if (event.request?.cookies) {
        event.request.cookies = {};
      }
      if (event.request?.headers?.['authorization']) {
        event.request.headers['authorization'] = '[FILTERED]';
      }
      return event;
    },
  });
}

// ── 3. CORS ─────────────────────────────────────────────────────────────────
const allowedOrigins = [
  ...env.CORS_ORIGIN.split(',').map(s => s.trim()),
  'https://quickxkart.vercel.app',
  'https://www.quickxkart.com',
].filter(Boolean);

console.log('CORS Whitelist:', allowedOrigins);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) {
      return callback(null, true);
    }
    
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // Logging to debug CORS issues
    console.warn(`CORS attempt from blocked origin: ${origin}`);
    
    if (env.NODE_ENV === 'development') {
      console.log(`Development mode: Allowing origin ${origin} anyway`);
      return callback(null, true);
    }

    callback(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,               // Required for HttpOnly cookie
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  exposedHeaders: ['X-Total-Count'],
}));

// ── 2. Helmet (security headers) ────────────────────────────────────────────
app.use(helmet());

// ── 4a. Webhook routes (raw body — must come BEFORE express.json) ──────────
// Razorpay signature is HMAC over the exact request bytes; once express.json()
// parses the body into an Object, we can no longer reproduce those bytes.
app.use(
  '/api/v1/webhooks',
  express.raw({ type: 'application/json', limit: '256kb' }),
  webhookRoutes,
);

// ── 4b. Body Parsing (10kb limit, JSON for the rest of the app) ────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ── 5. Cookie Parser ────────────────────────────────────────────────────────
app.use(cookieParser());

// ── 6. Morgan Logger (development only) ─────────────────────────────────────
if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ── 7. Global Rate Limit (100 req/min) ──────────────────────────────────────
app.use(
  '/api',
  rateLimit({
    windowMs: 60 * 1000, // 1 minute
    limit: 100,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many requests, please try again later',
      },
    },
  }),
);

// ── 8. Auth Rate Limit (10 req/min) ─────────────────────────────────────────
app.use(
  '/api/v1/auth',
  rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many authentication attempts, please try again later',
      },
    },
  }),
);

// ── 9. Health & Readiness Checks ────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    success: true,
    data: { status: 'ok', uptime: process.uptime() },
  });
});

app.get('/ready', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      success: true,
      data: { status: 'ready', database: 'connected' },
    });
  } catch (err) {
    console.error('Database readiness check failed:', err);
    res.status(503).json({
      success: false,
      error: { code: 'SERVICE_UNAVAILABLE', message: 'Database not ready' },
    });
  }
});

// ── 10. API Routes (versioned) ──────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/variants', variantRoutes);
app.use('/api/v1/cart', cartRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/media', mediaRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/coupons', couponRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/wishlist', wishlistRoutes);
app.use('/api/v1/admin', adminRoutes);

// ── 11. 404 Handler ─────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'The requested endpoint does not exist',
    },
  });
});

// ── 12. Central Error Handler (must be last) ────────────────────────────────
app.use(errorHandler);

export { app };
