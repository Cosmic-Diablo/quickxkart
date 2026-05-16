import type { Request, Response } from 'express';
import * as orderService from './order.service.js';

export async function placeOrder(req: Request, res: Response) {
  const order = await orderService.placeOrder(req.user!.id, req.body);
  res.status(201).json({ success: true, data: order });
}

export async function listOrders(req: Request, res: Response) {
  const page = req.query['page'] ? Number(req.query['page']) : 1;
  const limit = req.query['limit'] ? Number(req.query['limit']) : 20;
  const result = await orderService.listUserOrders(req.user!.id, page, limit);
  res.json({ success: true, data: result.orders, pagination: result.pagination });
}

export async function getOrderDetail(req: Request, res: Response) {
  const orderId = Number(req.params['id']);
  const order = await orderService.getOrderDetail(orderId, req.user!.id);
  res.json({ success: true, data: order });
}

export async function cancelOrder(req: Request, res: Response) {
  const orderId = Number(req.params['id']);
  const reason = (req.body?.reason as string | undefined) ?? null;
  const order = await orderService.cancelOrder(orderId, req.user!.id, reason);
  res.json({ success: true, data: order });
}
