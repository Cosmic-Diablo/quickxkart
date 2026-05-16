import { Router } from 'express';
import * as cartController from './cart.controller.js';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validate } from '../../middleware/validate.js';
import { validateCouponSchema } from '../coupons/coupon.schema.js';

const router = Router();

router.use(requireAuth);

router.get('/', cartController.getCart);
router.post('/', cartController.addToCart);
router.patch('/:cartItemId', cartController.updateCartItem);
router.delete('/:cartItemId', cartController.removeCartItem);
router.delete('/', cartController.clearCart);
router.post('/coupon', validate({ body: validateCouponSchema }), cartController.applyCoupon);

export { router as cartRoutes };
