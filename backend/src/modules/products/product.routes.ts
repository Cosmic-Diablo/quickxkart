import { Router } from 'express';
import * as productController from './product.controller.js';
import { requireAuth } from '../../middleware/requireAuth.js';
import { roleGuard } from '../../middleware/roleGuard.js';
import { validate } from '../../middleware/validate.js';
import {
  createProductSchema,
  updateProductSchema,
  productListQuerySchema,
  searchQuerySchema,
  productIdParamSchema,
  productSlugParamSchema,
} from './product.schema.js';
import { productReviewRoutes } from '../reviews/review.routes.js';

const router = Router();

// Public routes
router.get('/', validate({ query: productListQuerySchema }), productController.list);
router.get('/search', validate({ query: searchQuerySchema }), productController.search);
router.get('/featured', productController.featured);
router.get('/:slug', validate({ params: productSlugParamSchema }), productController.getBySlug);

// Nested public reviews list: GET /products/:productId/reviews
router.use('/:productId/reviews', productReviewRoutes);

// Admin routes
router.post(
  '/',
  requireAuth,
  roleGuard('ADMIN'),
  validate({ body: createProductSchema }),
  productController.create,
);
router.patch(
  '/:id',
  requireAuth,
  roleGuard('ADMIN'),
  validate({ params: productIdParamSchema, body: updateProductSchema }),
  productController.update,
);
router.delete(
  '/:id',
  requireAuth,
  roleGuard('ADMIN'),
  validate({ params: productIdParamSchema }),
  productController.remove,
);

export { router as productRoutes };
