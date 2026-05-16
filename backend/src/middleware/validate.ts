import type { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

/**
 * Zod validation middleware factory.
 * Validates body, query, and/or params against provided schemas.
 *
 * Usage:
 *   router.post('/products', validate({ body: createProductSchema }), controller.create);
 *   router.get('/products', validate({ query: listQuerySchema }), controller.list);
 */
export function validate(schemas: {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (schemas.body) {
      req.body = schemas.body.parse(req.body);
    }
    if (schemas.query) {
      const parsedQuery = schemas.query.parse(req.query);
      Object.defineProperty(req, 'query', {
        value: parsedQuery,
        writable: true,
        enumerable: true,
        configurable: true
      });
    }
    if (schemas.params) {
      const parsedParams = schemas.params.parse(req.params);
      Object.defineProperty(req, 'params', {
        value: parsedParams,
        writable: true,
        enumerable: true,
        configurable: true
      });
    }
    next();
  };
}
