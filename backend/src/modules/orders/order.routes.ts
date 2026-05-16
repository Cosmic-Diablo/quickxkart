import { Router } from 'express';
import * as orderController from './order.controller.js';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validate } from '../../middleware/validate.js';
import { createOrderSchema, orderIdParamSchema } from './order.schema.js';

const router = Router();

router.use(requireAuth);

router.post('/', validate({ body: createOrderSchema }), orderController.placeOrder);
router.get('/', orderController.listOrders);
router.get('/:id', validate({ params: orderIdParamSchema }), orderController.getOrderDetail);
router.patch('/:id/cancel', validate({ params: orderIdParamSchema }), orderController.cancelOrder);

export { router as orderRoutes };
