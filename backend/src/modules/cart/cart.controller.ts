import type { Request, Response } from 'express';
import * as cartService from './cart.service.js';

function formatCartResponse(cart: any) {
  const actualCart = cart.cart ? cart.cart : cart;
  const summary = cart.summary ? cart.summary : actualCart.summary;

  const subtotal = summary.subtotal;
  const shippingAmount = subtotal >= 99900 ? 0 : 4900; // Free above ₹999
  const gstAmount = summary.gstAmount;
  const discountAmount = summary.couponDiscount ?? 0;
  const total = Math.max(0, subtotal + gstAmount + shippingAmount - discountAmount);

  return {
    items: actualCart.items.map((it: any) => ({
      id: it.id,
      userId: it.userId,
      productId: it.productId,
      variantId: it.variantId,
      quantity: it.quantity,
      addedAt: it.addedAt,
      product: {
        id: it.product.id,
        slug: it.product.slug,
        name: it.product.name,
        basePrice: it.product.basePrice,
        discountedPrice: it.product.discountedPrice,
        gstRate: it.computed?.gstRate ?? 'RATE_12',
        images: it.product.images ?? [],
      },
      variant: it.variant,
    })),
    totalItems: summary.itemCount,
    subtotal,
    gstAmount,
    shippingAmount,
    discountAmount,
    total,
    appliedCouponCode: summary.couponCode ?? null,
  };
}

export async function getCart(req: Request, res: Response) {
  const cart = await cartService.getCart(req.user!.id);
  res.json({ success: true, data: formatCartResponse(cart) });
}

export async function addToCart(req: Request, res: Response) {
  await cartService.addToCart(req.user!.id, req.body);
  const cart = await cartService.getCart(req.user!.id);
  res.status(201).json({ success: true, data: formatCartResponse(cart) });
}

export async function updateCartItem(req: Request, res: Response) {
  const cartItemId = Number(req.params['cartItemId']);
  await cartService.updateCartItem(
    cartItemId,
    req.user!.id,
    req.body.quantity,
  );
  const cart = await cartService.getCart(req.user!.id);
  res.json({ success: true, data: formatCartResponse(cart) });
}

export async function removeCartItem(req: Request, res: Response) {
  const cartItemId = Number(req.params['cartItemId']);
  await cartService.removeCartItem(cartItemId, req.user!.id);
  const cart = await cartService.getCart(req.user!.id);
  res.json({ success: true, data: formatCartResponse(cart) });
}

export async function clearCart(req: Request, res: Response) {
  await cartService.clearCart(req.user!.id);
  const cart = await cartService.getCart(req.user!.id);
  res.json({ success: true, data: formatCartResponse(cart) });
}

export async function applyCoupon(req: Request, res: Response) {
  const result = await cartService.applyCouponPreview(req.user!.id, req.body.code);
  res.json({ success: true, data: formatCartResponse(result) });
}

