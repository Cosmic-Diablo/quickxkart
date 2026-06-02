import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import { calculateGST } from '../../services/gst.service.js';
import { validateAndComputeDiscount, type DiscountQuote } from '../coupons/coupon.service.js';

// ── Get Cart ────────────────────────────────────────────────────────────────

export async function getCart(userId: number) {
  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          basePrice: true,
          discountedPrice: true,
          isActive: true,
          isDeleted: true,
          images: {
            where: { isPrimary: true },
            take: 1,
            select: { url: true, altText: true },
          },
        },
      },
      variant: {
        select: {
          id: true,
          sku: true,
          size: true,
          color: true,
          colorHex: true,
          stock: true,
          status: true,
          additionalPrice: true,
        },
      },
    },
    orderBy: { addedAt: 'desc' },
  });

  // Compute totals with GST
  let subtotal = 0;
  let totalGst = 0;

  const cartItems = items.map((item) => {
    const effectivePrice = item.product.discountedPrice ?? item.product.basePrice;
    const unitPrice = effectivePrice + item.variant.additionalPrice;
    const lineTotal = unitPrice * item.quantity;
    const gst = calculateGST(unitPrice);
    const lineGst = gst.gstAmount * item.quantity;

    subtotal += lineTotal;
    totalGst += lineGst;

    return {
      ...item,
      computed: {
        unitPrice,
        lineTotal,
        gstRate: gst.gstRate,
        lineGstAmount: lineGst,
        lineTotalWithGst: lineTotal + lineGst,
      },
    };
  });

  return {
    items: cartItems,
    summary: {
      itemCount: items.length,
      subtotal,
      gstAmount: totalGst,
      total: subtotal + totalGst,
    },
  };
}

// ── Add to Cart (Upsert) ────────────────────────────────────────────────────

export async function addToCart(
  userId: number,
  data: { productId?: number; variantId: number; quantity: number },
) {
  // Verify product + variant exist and are available
  const variant = await prisma.productVariant.findUnique({
    where: { id: data.variantId },
    include: { product: { select: { isActive: true, isDeleted: true } } },
  });

  if (!variant || !variant.product.isActive || variant.product.isDeleted) {
    throw new AppError(404, 'NOT_FOUND', 'Product not found');
  }

  if (data.productId !== undefined && variant.productId !== data.productId) {
    throw new AppError(400, 'INVALID_REQUEST', 'Variant does not belong to the specified product');
  }

  if (variant.status !== 'ACTIVE' || variant.stock < data.quantity) {
    throw new AppError(409, 'OUT_OF_STOCK', `Insufficient stock. Available: ${variant.stock}`);
  }

  // Upsert: if user already has this variant in cart, update quantity
  const existing = await prisma.cartItem.findUnique({
    where: { userId_variantId: { userId, variantId: data.variantId } },
  });

  if (existing) {
    const newQty = existing.quantity + data.quantity;
    if (newQty > variant.stock) {
      throw new AppError(
        409,
        'OUT_OF_STOCK',
        `Cannot add more. Max available: ${variant.stock}, Already in cart: ${existing.quantity}`,
      );
    }

    return prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: newQty },
    });
  }

  return prisma.cartItem.create({
    data: {
      userId,
      productId: data.productId ?? variant.productId,
      variantId: data.variantId,
      quantity: data.quantity,
    },
  });
}

// ── Update Cart Item Quantity ────────────────────────────────────────────────

export async function updateCartItem(
  cartItemId: number,
  userId: number,
  quantity: number,
) {
  const item = await prisma.cartItem.findFirst({
    where: { id: cartItemId, userId },
    include: { variant: true },
  });

  if (!item) {
    throw new AppError(404, 'NOT_FOUND', 'Cart item not found');
  }

  if (quantity < 1) {
    throw new AppError(400, 'INVALID_REQUEST', 'Quantity must be at least 1');
  }

  if (quantity > item.variant.stock) {
    throw new AppError(409, 'OUT_OF_STOCK', `Maximum available: ${item.variant.stock}`);
  }

  return prisma.cartItem.update({
    where: { id: cartItemId },
    data: { quantity },
  });
}

// ── Remove Cart Item ────────────────────────────────────────────────────────

export async function removeCartItem(cartItemId: number, userId: number) {
  const item = await prisma.cartItem.findFirst({
    where: { id: cartItemId, userId },
  });

  if (!item) {
    throw new AppError(404, 'NOT_FOUND', 'Cart item not found');
  }

  await prisma.cartItem.delete({ where: { id: cartItemId } });
}

// ── Clear Cart ──────────────────────────────────────────────────────────────

export async function clearCart(userId: number) {
  await prisma.cartItem.deleteMany({ where: { userId } });
}

// ── Coupon Helpers ──────────────────────────────────────────────────────────

/**
 * Returns distinct categoryIds across the items currently in the user's cart.
 * Used by coupon validation to enforce category restrictions.
 */
export async function getCartCategoryIds(userId: number): Promise<number[]> {
  const items = await prisma.cartItem.findMany({
    where: { userId },
    select: { product: { select: { categoryId: true } } },
  });
  const ids = new Set<number>();
  for (const it of items) ids.add(it.product.categoryId);
  return [...ids];
}

/**
 * Apply a coupon to the user's current cart and return the new totals.
 * The coupon is NOT persisted on the cart — the frontend must re-send the
 * couponCode to placeOrder, where it is validated and consumed atomically.
 */
export async function applyCouponPreview(userId: number, code: string) {
  const cart = await getCart(userId);
  if (cart.summary.itemCount === 0) {
    throw new AppError(400, 'INVALID_REQUEST', 'Cart is empty');
  }
  const cartCategoryIds = await getCartCategoryIds(userId);
  const quote: DiscountQuote = await validateAndComputeDiscount({
    code,
    userId,
    cartTotalInPaise: cart.summary.total,
    shippingInPaise: 0,
    cartCategoryIds,
  });
  return {
    cart,
    coupon: quote,
    summary: {
      ...cart.summary,
      couponCode: quote.code,
      couponDiscount: quote.discountInPaise,
      total: Math.max(0, cart.summary.total - quote.discountInPaise),
    },
  };
}
