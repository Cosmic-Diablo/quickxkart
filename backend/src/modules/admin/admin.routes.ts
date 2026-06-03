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
router.patch('/orders/:id/address', adminController.updateOrderAddress);
router.get('/products/low-stock', adminController.getLowStockProducts);
router.get('/dashboard/stats', adminController.dashboardStats);

// User management
router.get('/users', adminController.listUsers);
router.post('/users', adminController.createUser);
router.patch('/users/:id/role', adminController.updateUserRole);
router.patch('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// User address management
router.get('/users/:id/addresses', adminController.listUserAddresses);
router.post('/users/:id/addresses', adminController.createUserAddress);
router.patch('/users/:userId/addresses/:addressId', adminController.updateUserAddress);
router.delete('/users/:userId/addresses/:addressId', adminController.deleteUserAddress);

// Sub-routers
router.use('/coupons', adminCouponRoutes);
router.use('/reviews', adminReviewRoutes);
router.use('/import', importRoutes);

export { router as adminRoutes };
