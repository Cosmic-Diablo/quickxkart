import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

/**
 * Application error with structured error code and HTTP status.
 * Use this for all intentional errors thrown in services/controllers.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly fields?: Record<string, string[]>;

  constructor(
    statusCode: number,
    code: string,
    message: string,
    fields?: Record<string, string[]>,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.fields = fields;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

/**
 * Central error handler — always last in the middleware chain.
 * Produces consistent JSON response shape for ALL error types.
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // ── Zod Validation Error ─────────────────────────────────────────────
  if (err instanceof ZodError) {
    const fields: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const path = issue.path.join('.') || '_root';
      if (!fields[path]) fields[path] = [];
      fields[path].push(issue.message);
    }
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        fields,
      },
    });
    return;
  }

  // ── Application Error (intentional) ──────────────────────────────────
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.fields ? { fields: err.fields } : {}),
      },
    });
    return;
  }

  // ── Prisma Known Errors ──────────────────────────────────────────────
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    // Unique constraint violation
    if (err.code === 'P2002') {
      const target = (err.meta?.['target'] as string[] | undefined) ?? [];
      res.status(409).json({
        success: false,
        error: {
          code: 'CONFLICT',
          message: `Duplicate value for: ${target.join(', ')}`,
        },
      });
      return;
    }
    // Record not found
    if (err.code === 'P2025') {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Resource not found',
        },
      });
      return;
    }
  }

  // ── Legacy error shape (statusCode + code on plain Error) ────────────
  const legacyErr = err as Error & { statusCode?: number; code?: string };
  if (legacyErr.statusCode && legacyErr.code) {
    res.status(legacyErr.statusCode).json({
      success: false,
      error: {
        code: legacyErr.code,
        message: legacyErr.message,
      },
    });
    return;
  }

  // ── Unhandled Error (500) ────────────────────────────────────────────
  logger.error('Unhandled error:', {
    message: err.message,
    stack: env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message:
        env.NODE_ENV === 'production'
          ? 'An unexpected error occurred'
          : err.message,
    },
  });
}
