import type { Request, Response, NextFunction } from 'express';
import type { Role } from '@prisma/client';
import { AppError } from './errorHandler.js';

/**
 * Role-based access control middleware factory.
 * Ensures the authenticated user has one of the required roles.
 *
 * Usage:
 *   router.post('/products', requireAuth, roleGuard('ADMIN'), controller.create);
 */
export function roleGuard(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError(
        403,
        'FORBIDDEN',
        'You do not have permission to access this resource',
      );
    }

    next();
  };
}
