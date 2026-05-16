import type { Request, Response, NextFunction } from 'express';
import { verifyAccess } from '../utils/jwt.js';
import { AppError } from './errorHandler.js';

/**
 * Middleware: Extracts and verifies JWT from Authorization header.
 * Attaches decoded payload to req.user.
 *
 * Always applied before any route that needs authentication.
 */
export function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    throw new AppError(401, 'UNAUTHORIZED', 'No access token provided');
  }

  const token = authHeader.slice(7); // Remove "Bearer "

  try {
    const payload = verifyAccess(token);
    req.user = { id: payload.userId, role: payload.role };
    next();
  } catch (err) {
    const error = err as Error;
    if (error.name === 'TokenExpiredError') {
      throw new AppError(401, 'TOKEN_EXPIRED', 'Access token expired');
    }
    throw new AppError(401, 'TOKEN_INVALID', 'Invalid or tampered access token');
  }
}
