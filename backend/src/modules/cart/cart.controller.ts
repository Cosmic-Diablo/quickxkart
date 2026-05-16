import type { Request, Response } from 'express';
import * as cartService from './cart.service.js';

export async function getCart(req: Request, res: Response) {
  const cart = await cartService.getCart(req.user!.id);
  res.json({ success: true, data: cart });
}

export async function addToCart(req: Request, res: Response) {
  const item = await cartService.addToCart(req.user!.id, req.body);
  res.status(201).json({ success: true, data: item });
}

export async function updateCartItem(req: Request, res: Response) {
  const cartItemId = Number(req.params['cartItemId']);
  const item = await cartService.updateCartItem(
    cartItemId,
    req.user!.id,
    req.body.quantity,
  );
  res.json({ success: true, data: item });
}

export async function removeCartItem(req: Request, res: Response) {
  const cartItemId = Number(req.params['cartItemId']);
  await cartService.removeCartItem(cartItemId, req.user!.id);
  res.json({ success: true, data: { message: 'Item removed from cart' } });
}

export async function clearCart(req: Request, res: Response) {
  await cartService.clearCart(req.user!.id);
  res.json({ success: true, data: { message: 'Cart cleared' } });
}

export async function applyCoupon(req: Request, res: Response) {
  const result = await cartService.applyCouponPreview(req.user!.id, req.body.code);
  res.json({ success: true, data: result });
}
