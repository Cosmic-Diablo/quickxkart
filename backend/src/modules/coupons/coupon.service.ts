import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import type { Prisma, PrismaClient } from '@prisma/client';
import type { CreateCouponInput, UpdateCouponInput } from './coupon.schema.js';

type Tx = Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>;

export interface DiscountQuote {
  couponId: number;
  code: string;
  type: 'PERCENTAGE' | 'FLAT' | 'FREE_SHIPPING';
  discountInPaise: number;
  freeShipping: boolean;
}

/**
 * Validate a coupon code for a user against a cart total. Returns the discount
 * preview but does NOT persist anything — the actual usageCount increment
 * happens atomically inside placeOrder so concurrent orders cannot bypass
 * usage limits.
 *
 * Discount is applied AFTER GST per spec — cartTotalInPaise should be the
 * GST-inclusive total before any discount.
 */
export async function validateAndComputeDiscount(params: {
  code: string;
  userId: number;
  cartTotalInPaise: number;
  shippingInPaise?: number;
  cartCategoryIds?: number[];
}): Promise<DiscountQuote> {
  const code = params.code.toUpperCase().trim();
  const coupon = await prisma.coupon.findUnique({
    where: { code },
    include: { categories: { select: { id: true } } },
  });

  if (!coupon || !coupon.isActive) {
    throw new AppError(400, 'INVALID_COUPON', 'Coupon code is invalid');
  }

  const now = new Date();
  if (now < coupon.validFrom || now > coupon.validUntil) {
    throw new AppError(400, 'INVALID_COUPON', 'Coupon has expired or is not yet active');
  }

  if (params.cartTotalInPaise < coupon.minOrderValue) {
    throw new AppError(
      400,
      'INVALID_COUPON',
      `Minimum order value of ₹${(coupon.minOrderValue / 100).toFixed(2)} required`,
    );
  }

  if (coupon.usageLimit !== null && coupon.usageCount >= coupon.usageLimit) {
    throw new AppError(400, 'INVALID_COUPON', 'Coupon usage limit reached');
  }

  // Per-user limit
  const usedByUser = await prisma.couponUsage.count({
    where: { couponId: coupon.id, userId: params.userId },
  });
  if (usedByUser >= coupon.perUserLimit) {
    throw new AppError(400, 'INVALID_COUPON', 'You have already used this coupon');
  }

  // Category restriction
  if (coupon.categories.length > 0) {
    const couponCatIds = new Set(coupon.categories.map((c) => c.id));
    const cartCats = params.cartCategoryIds ?? [];
    const overlap = cartCats.some((id) => couponCatIds.has(id));
    if (!overlap) {
      throw new AppError(
        400,
        'INVALID_COUPON',
        'Coupon is not applicable to items in your cart',
      );
    }
  }

  // Compute discount
  let discountInPaise = 0;
  let freeShipping = false;
  if (coupon.type === 'PERCENTAGE') {
    discountInPaise = Math.floor((params.cartTotalInPaise * coupon.value) / 100);
    if (coupon.maxDiscount !== null && coupon.maxDiscount !== undefined) {
      discountInPaise = Math.min(discountInPaise, coupon.maxDiscount);
    }
  } else if (coupon.type === 'FLAT') {
    discountInPaise = Math.min(coupon.value, params.cartTotalInPaise);
  } else if (coupon.type === 'FREE_SHIPPING') {
    freeShipping = true;
    discountInPaise = params.shippingInPaise ?? 0;
  }

  return {
    couponId: coupon.id,
    code: coupon.code,
    type: coupon.type,
    discountInPaise,
    freeShipping,
  };
}

/**
 * Atomically consume a coupon: increment usageCount with a conditional update
 * that fails if usage limit was reached between validation and consumption.
 * Throws if the limit was just hit by another concurrent order.
 *
 * Must be called inside a Prisma transaction.
 */
export async function consumeCoupon(
  tx: Tx,
  couponId: number,
  userId: number,
  orderId: number,
  discountApplied: number,
): Promise<void> {
  const coupon = await tx.coupon.findUnique({ where: { id: couponId } });
  if (!coupon || !coupon.isActive) {
    throw new AppError(400, 'INVALID_COUPON', 'Coupon no longer valid');
  }

  if (coupon.usageLimit === null) {
    // No limit — just increment
    await tx.coupon.update({
      where: { id: couponId },
      data: { usageCount: { increment: 1 } },
    });
  } else {
    // Conditional update: only succeed if usageCount < usageLimit
    const result = await tx.coupon.updateMany({
      where: { id: couponId, usageCount: { lt: coupon.usageLimit } },
      data: { usageCount: { increment: 1 } },
    });
    if (result.count !== 1) {
      throw new AppError(409, 'COUPON_EXHAUSTED', 'Coupon usage limit reached');
    }
  }

  await tx.couponUsage.create({
    data: { couponId, userId, orderId, discountApplied },
  });
}

// ── Admin CRUD ──────────────────────────────────────────────────────────────

export async function createCoupon(input: CreateCouponInput) {
  const { categoryIds, ...rest } = input;
  return prisma.coupon.create({
    data: {
      ...rest,
      categories: categoryIds && categoryIds.length > 0
        ? { connect: categoryIds.map((id) => ({ id })) }
        : undefined,
    },
    include: { categories: { select: { id: true, name: true } } },
  });
}

export async function listCoupons(filters: { isActive?: boolean }) {
  const where: Prisma.CouponWhereInput = {};
  if (filters.isActive !== undefined) where.isActive = filters.isActive;
  return prisma.coupon.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { categories: { select: { id: true, name: true } } },
  });
}

export async function getCouponById(id: number) {
  const coupon = await prisma.coupon.findUnique({
    where: { id },
    include: { categories: { select: { id: true, name: true } } },
  });
  if (!coupon) throw new AppError(404, 'NOT_FOUND', 'Coupon not found');
  return coupon;
}

export async function updateCoupon(id: number, input: UpdateCouponInput) {
  const exists = await prisma.coupon.findUnique({ where: { id } });
  if (!exists) throw new AppError(404, 'NOT_FOUND', 'Coupon not found');

  const { categoryIds, ...rest } = input;
  return prisma.coupon.update({
    where: { id },
    data: {
      ...rest,
      ...(categoryIds !== undefined && {
        categories: { set: categoryIds.map((cid) => ({ id: cid })) },
      }),
    },
    include: { categories: { select: { id: true, name: true } } },
  });
}

export async function deactivateCoupon(id: number) {
  const exists = await prisma.coupon.findUnique({ where: { id } });
  if (!exists) throw new AppError(404, 'NOT_FOUND', 'Coupon not found');
  return prisma.coupon.update({ where: { id }, data: { isActive: false } });
}
