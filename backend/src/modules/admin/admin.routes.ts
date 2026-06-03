import { Router } from 'express';
import * as adminController from './admin.controller.js';
import { requireAuth } from '../../middleware/requireAuth.js';
import { roleGuard } from '../../middleware/roleGuard.js';
import { adminCouponRoutes } from '../coupons/coupon.routes.js';
import { adminReviewRoutes } from '../reviews/review.routes.js';
import { importRoutes } from '../import/import.routes.js';

const router = Router();

// All admin routes require authentication + ADMIN role
router.use(requireAuth, roleGuard('ADMIN'));

router.get('/orders', adminController.listAllOrders);
router.patch('/orders/:id/status', adminController.updateOrderStatus);
router.patch('/orders/:id/payment', adminController.updateOrderPayment);
router.get('/products/low-stock', adminController.getLowStockProducts);
router.get('/dashboard/stats', adminController.dashboardStats);
router.get('/users', adminController.listUsers);
router.patch('/users/:id/role', adminController.updateUserRole);

// Sub-routers
router.use('/coupons', adminCouponRoutes);
router.use('/reviews', adminReviewRoutes);
router.use('/import', importRoutes);

export { router as adminRoutes };
