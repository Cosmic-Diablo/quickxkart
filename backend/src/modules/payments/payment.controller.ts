import type { Request, Response } from 'express';
import { AppError } from '../../middleware/errorHandler.js';
import * as paymentService from './payment.service.js';

export async function createOrder(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const result = await paymentService.createPaymentForOrder(req.body.orderId, req.user.id);
  res.status(201).json({ success: true, data: result });
}

export async function verifyPayment(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const result = await paymentService.verifyAndCapture({
    orderId: req.body.orderId,
    userId: req.user.id,
    razorpayOrderId: req.body.razorpayOrderId,
    razorpayPaymentId: req.body.razorpayPaymentId,
    razorpaySignature: req.body.razorpaySignature,
  });
  res.json({ success: true, data: result });
}

export async function getStatus(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const orderId = Number(req.params['orderId']);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    throw new AppError(400, 'INVALID_REQUEST', 'Invalid order id');
  }
  const status = await paymentService.getPaymentStatus(orderId, req.user.id);
  res.json({ success: true, data: status });
}
