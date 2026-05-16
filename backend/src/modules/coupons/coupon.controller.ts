import type { Request, Response } from 'express';
import { AppError } from '../../middleware/errorHandler.js';
import * as couponService from './coupon.service.js';
import * as cartService from '../cart/cart.service.js';

export async function validateCoupon(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  // Compute on the user's current cart.
  const cart = await cartService.getCart(req.user.id);
  const cartCategoryIds = await cartService.getCartCategoryIds(req.user.id);
  const quote = await couponService.validateAndComputeDiscount({
    code: req.body.code,
    userId: req.user.id,
    cartTotalInPaise: cart.summary.total,
    shippingInPaise: 0,
    cartCategoryIds,
  });
  res.json({ success: true, data: quote });
}

// ── Admin ───────────────────────────────────────────────────────────────────

export async function createCoupon(req: Request, res: Response) {
  const coupon = await couponService.createCoupon(req.body);
  res.status(201).json({ success: true, data: coupon });
}

export async function listCoupons(req: Request, res: Response) {
  const isActive =
    req.query['isActive'] === 'true'
      ? true
      : req.query['isActive'] === 'false'
        ? false
        : undefined;
  const coupons = await couponService.listCoupons({ isActive });
  res.json({ success: true, data: coupons });
}

export async function getCoupon(req: Request, res: Response) {
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'INVALID_REQUEST', 'Invalid coupon id');
  }
  const coupon = await couponService.getCouponById(id);
  res.json({ success: true, data: coupon });
}

export async function updateCoupon(req: Request, res: Response) {
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'INVALID_REQUEST', 'Invalid coupon id');
  }
  const coupon = await couponService.updateCoupon(id, req.body);
  res.json({ success: true, data: coupon });
}

export async function deactivateCoupon(req: Request, res: Response) {
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'INVALID_REQUEST', 'Invalid coupon id');
  }
  const coupon = await couponService.deactivateCoupon(id);
  res.json({ success: true, data: coupon });
}
