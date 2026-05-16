import type { Request, Response } from 'express';
import { AppError } from '../../middleware/errorHandler.js';
import * as wishlistService from './wishlist.service.js';

export async function list(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const items = await wishlistService.list(req.user.id);
  res.json({ success: true, data: items });
}

export async function toggle(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const result = await wishlistService.toggle(req.user.id, req.body);
  res.json({ success: true, data: result });
}

export async function remove(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const productId = Number(req.params['productId']);
  if (!Number.isInteger(productId) || productId <= 0) {
    throw new AppError(400, 'INVALID_REQUEST', 'Invalid product id');
  }
  await wishlistService.remove(req.user.id, productId);
  res.json({ success: true, data: { removed: true } });
}

export async function moveToCart(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const result = await wishlistService.moveToCart(req.user.id, req.body);
  res.json({ success: true, data: result });
}
