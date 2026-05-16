import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validate } from '../../middleware/validate.js';
import * as paymentController from './payment.controller.js';
import { createOrderSchema, verifyPaymentSchema } from './payment.schema.js';

const router = Router();

router.post(
  '/create-order',
  requireAuth,
  validate({ body: createOrderSchema }),
  paymentController.createOrder,
);

router.post(
  '/verify',
  requireAuth,
  validate({ body: verifyPaymentSchema }),
  paymentController.verifyPayment,
);

router.get('/orders/:orderId/status', requireAuth, paymentController.getStatus);

export { router as paymentRoutes };
