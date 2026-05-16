import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { roleGuard } from '../../middleware/roleGuard.js';
import { validate } from '../../middleware/validate.js';
import * as couponController from './coupon.controller.js';
import {
  createCouponSchema,
  updateCouponSchema,
  validateCouponSchema,
} from './coupon.schema.js';

// Customer-facing: validate a coupon against my cart
const customerRouter = Router();
customerRouter.post(
  '/validate',
  requireAuth,
  validate({ body: validateCouponSchema }),
  couponController.validateCoupon,
);

// Admin: full CRUD
const adminRouter = Router();
adminRouter.use(requireAuth, roleGuard('ADMIN'));
adminRouter.get('/', couponController.listCoupons);
adminRouter.post('/', validate({ body: createCouponSchema }), couponController.createCoupon);
adminRouter.get('/:id', couponController.getCoupon);
adminRouter.patch('/:id', validate({ body: updateCouponSchema }), couponController.updateCoupon);
adminRouter.delete('/:id', couponController.deactivateCoupon);

export { customerRouter as couponRoutes, adminRouter as adminCouponRoutes };
