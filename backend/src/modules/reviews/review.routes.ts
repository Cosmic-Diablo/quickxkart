import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { roleGuard } from '../../middleware/roleGuard.js';
import { validate } from '../../middleware/validate.js';
import * as reviewController from './review.controller.js';
import {
  createReviewSchema,
  updateReviewSchema,
  moderateReviewSchema,
} from './review.schema.js';

// Mounted under /api/v1/reviews
const router = Router();
router.post(
  '/',
  requireAuth,
  validate({ body: createReviewSchema }),
  reviewController.createReview,
);
router.get('/me', requireAuth, reviewController.listMyReviews);
router.patch(
  '/:id',
  requireAuth,
  validate({ body: updateReviewSchema }),
  reviewController.updateReview,
);
router.delete('/:id', requireAuth, reviewController.deleteReview);

// Mounted under /api/v1/products/:productId/reviews (public)
const productReviewsRouter = Router({ mergeParams: true });
productReviewsRouter.get('/', reviewController.listProductReviews);

// Mounted under /api/v1/admin/reviews
const adminRouter = Router();
adminRouter.use(requireAuth, roleGuard('ADMIN'));
adminRouter.get('/', reviewController.adminListReviews);
adminRouter.patch(
  '/:id',
  validate({ body: moderateReviewSchema }),
  reviewController.moderateReview,
);

export {
  router as reviewRoutes,
  productReviewsRouter as productReviewRoutes,
  adminRouter as adminReviewRoutes,
};
