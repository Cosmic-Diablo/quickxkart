import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import { calculateGST } from '../../services/gst.service.js';
import { reserveStockInTx, releaseStockInTx } from '../../services/sku.service.js';
import { buildPaginationMeta } from '../../utils/pagination.js';
import { validateAndComputeDiscount, consumeCoupon } from '../coupons/coupon.service.js';
import { emailService } from '../../services/email/email.service.js';
import { logger } from '../../config/logger.js';
import type { AddressType, OrderPaymentStatus, OrderStatus, PrismaClient } from '@prisma/client';
import type { CreateOrderInput } from './order.schema.js';

type Tx = Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>;

// ── Order State Machine ─────────────────────────────────────────────────────

export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: ['REFUNDED'],
  CANCELLED: [],
  REFUNDED: [],
};

export function assertTransition(from: OrderStatus, to: OrderStatus) {
  const allowed = ORDER_TRANSITIONS[from] ?? [];
  if (!allowed.includes(to)) {
    throw new AppError(
      400,
      'INVALID_REQUEST',
      `Cannot transition from "${from}" to "${to}". Allowed: ${allowed.join(', ') || 'none'}`,
    );
  }
}

interface TransitionExtras {
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  cancellationReason?: string | null;
}

/**
 * Apply a status transition inside a transaction:
 *   - Validates the transition against the state machine
 *   - Updates Order with side-effect timestamps
 *   - Inserts an OrderStatusHistory row
 *
 * Email dispatch is queued via the returned `notify` callback — invoke it
 * AFTER the transaction commits so a slow SMTP doesn't hold DB locks and an
 * email failure cannot roll back the status change.
 */
export async function transitionOrderStatusInTx(
  tx: Tx,
  orderId: number,
  toStatus: OrderStatus,
  options: {
    actorId?: number | null;
    notes?: string | null;
    extras?: TransitionExtras;
  } = {},
): Promise<{ notify: () => void }> {
  const order = await tx.order.findUnique({
    where: { id: orderId },
    include: { user: true },
  });
  if (!order) throw new AppError(404, 'NOT_FOUND', 'Order not found');
  assertTransition(order.status, toStatus);

  const sideEffects: Record<string, Date | string | null> = {};
  if (toStatus === 'SHIPPED') sideEffects['shippedAt'] = new Date();
  if (toStatus === 'DELIVERED') {
    sideEffects['deliveredAt'] = new Date();
    // COD cash is collected on delivery → flip payment to PAID on the same
    // independent payment axis used everywhere else (see setOrderPayment).
    // Idempotent: a Razorpay order that's already PAID is left untouched, so
    // the two paths never fight. Revenue keys off paymentStatus only — never
    // off paymentProvider — so COD and Razorpay both count once delivered.
    if (order.paymentStatus !== 'PAID') sideEffects['paymentStatus'] = 'PAID';
  }
  if (toStatus === 'CANCELLED') sideEffects['cancelledAt'] = new Date();
  if (options.extras?.trackingNumber !== undefined)
    sideEffects['trackingNumber'] = options.extras.trackingNumber;
  if (options.extras?.trackingUrl !== undefined)
    sideEffects['trackingUrl'] = options.extras.trackingUrl;
  if (options.extras?.cancellationReason !== undefined)
    sideEffects['cancellationReason'] = options.extras.cancellationReason;

  await tx.order.update({
    where: { id: orderId },
    data: { status: toStatus, ...sideEffects },
  });

  await tx.orderStatusHistory.create({
    data: {
      orderId,
      fromStatus: order.status,
      toStatus,
      changedById: options.actorId ?? null,
      notes: options.notes ?? null,
    },
  });

  return {
    notify: () => {
      // Fire-and-forget — log only, never throw.
      try {
        if (toStatus === 'CANCELLED' || toStatus === 'CONFIRMED' ||
            toStatus === 'PROCESSING' || toStatus === 'SHIPPED' ||
            toStatus === 'DELIVERED' || toStatus === 'REFUNDED') {
          emailService.sendOrderStatus(order.user.email, {
            name: order.user.name,
            orderId: order.id,
            status: toStatus,
            trackingNumber: options.extras?.trackingNumber ?? null,
            trackingUrl: options.extras?.trackingUrl ?? null,
            cancellationReason: options.extras?.cancellationReason ?? null,
          });
        }
      } catch (err) {
        logger.error('order_status_email_failed', {
          orderId,
          toStatus,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    },
  };
}

// ── Place Order ─────────────────────────────────────────────────────────────

export async function placeOrder(userId: number, data: CreateOrderInput) {
  const address = await prisma.address.findFirst({
    where: { id: data.addressId, userId },
  });
  if (!address) {
    throw new AppError(404, 'NOT_FOUND', 'Address not found');
  }

  const cartItems = await prisma.cartItem.findMany({
    where: { userId },
    include: { product: true, variant: true },
  });

  if (cartItems.length === 0) {
    throw new AppError(400, 'INVALID_REQUEST', 'Cart is empty');
  }

  // Validate coupon (if provided) BEFORE the transaction — fast fail without
  // touching stock. We re-validate inside the transaction via consumeCoupon
  // for atomicity against concurrent orders.
  let couponQuote: Awaited<ReturnType<typeof validateAndComputeDiscount>> | null = null;
  let preComputedSubtotal = 0;
  let preComputedGst = 0;
  for (const item of cartItems) {
    const effectivePrice = item.product.discountedPrice ?? item.product.basePrice;
    const unitPrice = effectivePrice + item.variant.additionalPrice;
    const gst = calculateGST(unitPrice);
    preComputedSubtotal += unitPrice * item.quantity;
    preComputedGst += gst.gstAmount * item.quantity;
  }
  const preComputedTotal = preComputedSubtotal + preComputedGst;

  const shippingAmount = preComputedSubtotal >= 99900 ? 0 : 4900;

  if (data.couponCode) {
    const cartCategoryIds = [...new Set(cartItems.map((i) => i.product.categoryId))];
    couponQuote = await validateAndComputeDiscount({
      code: data.couponCode,
      userId,
      cartTotalInPaise: preComputedTotal,
      shippingInPaise: shippingAmount,
      cartCategoryIds,
    });
  }

  const result = await prisma.$transaction(async (tx) => {
    let subtotal = 0;
    let totalGst = 0;
    const orderItemsData: Array<{
      productId: number;
      variantId: number;
      productName: string;
      variantSku: string;
      size: string;
      color: string;
      quantity: number;
      unitPrice: number;
      gstRate: number;
      gstAmount: number;
      total: number;
    }> = [];

    for (const item of cartItems) {
      if (!item.product.isActive || item.product.isDeleted) {
        throw new AppError(
          409,
          'CONFLICT',
          `Product "${item.product.name}" is no longer available`,
        );
      }

      // Reserve stock on the same transaction client
      await reserveStockInTx(tx, item.variantId, item.quantity);

      const effectivePrice = item.product.discountedPrice ?? item.product.basePrice;
      const unitPrice = effectivePrice + item.variant.additionalPrice;
      const lineTotal = unitPrice * item.quantity;
      const gst = calculateGST(unitPrice);
      const lineGst = gst.gstAmount * item.quantity;

      subtotal += lineTotal;
      totalGst += lineGst;

      orderItemsData.push({
        productId: item.productId,
        variantId: item.variantId,
        productName: item.product.name,
        variantSku: item.variant.sku,
        size: item.variant.size,
        color: item.variant.color,
        quantity: item.quantity,
        unitPrice,
        gstRate: gst.gstRate,
        gstAmount: lineGst,
        total: lineTotal + lineGst,
      });
    }

    const beforeDiscountTotal = subtotal + totalGst + shippingAmount;

    // Apply coupon discount AFTER GST per spec
    let discountAmount = 0;
    let couponData:
      | { id: number; code: string; discount: number }
      | null = null;
    if (couponQuote) {
      // Atomic consume — throws if usage limit just hit
      // We don't know orderId yet, so create order first then call consume.
      // (Coupon usageCount is incremented when CouponUsage row is created.)
      discountAmount = couponQuote.discountInPaise;
      couponData = {
        id: couponQuote.couponId,
        code: couponQuote.code,
        discount: couponQuote.discountInPaise,
      };
    }

    const total = Math.max(0, beforeDiscountTotal - discountAmount);

    // Create order with items
    const order = await tx.order.create({
      data: {
        userId,
        addressId: data.addressId,
        subtotal,
        gstAmount: totalGst,
        shippingAmount,
        discountAmount,
        couponId: couponData?.id ?? null,
        couponCode: couponData?.code ?? null,
        couponDiscount: discountAmount,
        total,
        notes: data.notes ?? null,
        paymentProvider: data.paymentProvider ?? 'RAZORPAY',
        status: data.paymentProvider === 'COD' ? 'CONFIRMED' : 'PENDING',
        items: { create: orderItemsData },
      },
      include: { items: true, address: true, user: true },
    });

    // Atomic coupon consume (after order exists for orderId)
    if (couponData) {
      await consumeCoupon(tx, couponData.id, userId, order.id, couponData.discount);
    }

    // Status history: order created in PENDING or CONFIRMED for COD
    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        toStatus: data.paymentProvider === 'COD' ? 'CONFIRMED' : 'PENDING',
        notes: data.paymentProvider === 'COD' ? 'Order confirmed with Cash on Delivery' : 'Order placed',
      },
    });

    // Clear user's cart
    await tx.cartItem.deleteMany({ where: { userId } });

    return order;
  });

  // Fire-and-forget confirmation email for COD orders immediately
  if (result.paymentProvider === 'COD') {
    try {
      emailService.sendOrderPlaced(result.user.email, {
        name: result.user.name,
        orderId: result.id,
        totalPaise: result.total,
        itemCount: result.items.length,
      });
    } catch (err) {
      logger.error('cod_order_placed_email_failed', {
        orderId: result.id,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return result;
}

// ── List User Orders ────────────────────────────────────────────────────────

export async function listUserOrders(userId: number, page = 1, limit = 20) {
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where: { userId },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          select: {
            productName: true,
            variantSku: true,
            quantity: true,
            total: true,
          },
        },
        _count: { select: { items: true } },
      },
    }),
    prisma.order.count({ where: { userId } }),
  ]);

  return {
    orders,
    pagination: buildPaginationMeta(total, page, limit),
  };
}

// ── Get Order Detail ────────────────────────────────────────────────────────

export async function getOrderDetail(orderId: number, userId: number) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: {
      items: true,
      address: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
    },
  });

  if (!order) {
    throw new AppError(404, 'NOT_FOUND', 'Order not found');
  }

  return order;
}

// ── Cancel Order ────────────────────────────────────────────────────────────

export async function cancelOrder(
  orderId: number,
  userId: number,
  reason: string | null = null,
) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { items: true },
  });

  if (!order) {
    throw new AppError(404, 'NOT_FOUND', 'Order not found');
  }

  if (!['PENDING', 'CONFIRMED'].includes(order.status)) {
    throw new AppError(
      400,
      'INVALID_REQUEST',
      `Cannot cancel order with status "${order.status}". Only PENDING or CONFIRMED orders can be cancelled.`,
    );
  }

  const { notify, updated } = await prisma.$transaction(async (tx) => {
    // Release stock for all items
    for (const item of order.items) {
      await releaseStockInTx(tx, item.variantId, item.quantity);
    }
    const trans = await transitionOrderStatusInTx(tx, orderId, 'CANCELLED', {
      actorId: userId,
      notes: reason ?? 'Cancelled by customer',
      extras: { cancellationReason: reason },
    });
    const updated = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    return { notify: trans.notify, updated };
  });

  notify();
  return updated!;
}

// ── Admin: Update Status ────────────────────────────────────────────────────

export async function adminUpdateOrderStatus(
  orderId: number,
  toStatus: OrderStatus,
  actorId: number,
  options: { notes?: string | null; extras?: TransitionExtras } = {},
) {
  const { notify, updated } = await prisma.$transaction(async (tx) => {
    const trans = await transitionOrderStatusInTx(tx, orderId, toStatus, {
      actorId,
      notes: options.notes ?? null,
      extras: options.extras,
    });

    // If admin cancels, also release stock
    if (toStatus === 'CANCELLED') {
      const items = await tx.orderItem.findMany({ where: { orderId } });
      for (const item of items) {
        await releaseStockInTx(tx, item.variantId, item.quantity);
      }
    }

    const updated = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true, user: { select: { id: true, email: true, name: true } } },
    });
    return { notify: trans.notify, updated };
  });

  notify();
  return updated!;
}

// ── Payment status — independent axis, idempotent ───────────────────────────

/** Where a payment status change originated. Audit/telemetry only. */
export type PaymentSource = 'ADMIN' | 'COD_DELIVERY' | 'RAZORPAY';

/**
 * The ONE setter every payment path funnels through. Updates `paymentStatus`
 * DIRECTLY and intentionally does NOT run the fulfillment state machine
 * (`assertTransition`) — payment is an axis independent of order status, so an
 * admin can mark any order Paid/Unpaid at any point without walking
 * Confirmed → Processing → Shipped → Delivered.
 *
 * Idempotent: if the order is already in the target `paymentStatus` it returns
 * the order unchanged — no duplicate write, no re-fired side effect — so the
 * three callers can never conflict:
 *   - admin manual toggle now → `adminSetOrderPayment`
 *   - COD auto-paid on DELIVERED → `transitionOrderStatusInTx`
 *   - Razorpay verify/webhook later → call with `source: 'RAZORPAY'`
 *
 * Revenue keys off `paymentStatus` only (never `paymentProvider`), so COD and
 * Razorpay orders count identically once this flips them to PAID.
 *
 * INTEGRATION POINT (Razorpay): when the verify/webhook flow in
 * `modules/payments/payment.service.ts` is finalised, route its paymentStatus
 * write through this setter (`setOrderPayment(orderId, 'PAID', { source: 'RAZORPAY' })`)
 * so there is exactly one write path for the payment axis.
 */
export async function setOrderPayment(
  orderId: number,
  paymentStatus: OrderPaymentStatus,
  meta: { actorId?: number | null; source: PaymentSource },
) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, 'NOT_FOUND', 'Order not found');

  // Idempotent no-op: already in the target state.
  if (order.paymentStatus === paymentStatus) {
    return order;
  }

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: { paymentStatus },
  });

  logger.info('order_payment_updated', {
    orderId,
    from: order.paymentStatus,
    to: paymentStatus,
    source: meta.source,
    actorId: meta.actorId ?? null,
  });

  return updated;
}

/** Thin admin wrapper over the shared setter — manual, out-of-sequence toggle. */
export async function adminSetOrderPayment(
  orderId: number,
  paymentStatus: OrderPaymentStatus,
  actorId: number,
) {
  return setOrderPayment(orderId, paymentStatus, { actorId, source: 'ADMIN' });
}

// ── Admin: Update Shipping Address ──────────────────────────────────────────

export interface AdminOrderAddressInput {
  fullName?: string;
  phone?: string;
  line1?: string;
  line2?: string | null;
  city?: string;
  state?: string;
  pincode?: string;
  label?: string | null;
  type?: AddressType;
}

/**
 * Correct the delivery info on an order. Orders reference the `address` row
 * directly (no embedded snapshot), so an admin edit updates that row in place
 * and re-reads the order with the fresh address attached. Only the fields the
 * admin actually changed are written.
 */
export async function adminUpdateOrderAddress(orderId: number, data: AdminOrderAddressInput) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError(404, 'NOT_FOUND', 'Order not found');

  await prisma.address.update({
    where: { id: order.addressId },
    data: {
      ...(data.fullName !== undefined && { fullName: data.fullName }),
      ...(data.phone !== undefined && { phone: data.phone }),
      ...(data.line1 !== undefined && { line1: data.line1 }),
      ...(data.line2 !== undefined && { line2: data.line2 }),
      ...(data.city !== undefined && { city: data.city }),
      ...(data.state !== undefined && { state: data.state }),
      ...(data.pincode !== undefined && { pincode: data.pincode }),
      ...(data.label !== undefined && { label: data.label }),
      ...(data.type !== undefined && { type: data.type }),
    },
  });

  return prisma.order.findUnique({
    where: { id: orderId },
    include: {
      address: true,
      items: {
        select: {
          productName: true,
          quantity: true,
          total: true,
          product: { select: { slug: true } },
        },
      },
      user: { select: { id: true, email: true, name: true } },
      _count: { select: { items: true } },
    },
  });
}
