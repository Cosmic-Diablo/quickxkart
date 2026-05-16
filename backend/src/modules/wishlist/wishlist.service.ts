import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import type { ToggleWishlistInput, MoveToCartInput } from './wishlist.schema.js';

const MAX_ITEMS_PER_USER = 100;

/**
 * Toggle a product in the user's wishlist:
 *   - If absent → add (returns { added: true })
 *   - If present → remove (returns { removed: true })
 * Enforces a 100-item cap on add.
 */
export async function toggle(userId: number, input: ToggleWishlistInput) {
  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId, productId: input.productId } },
  });

  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    return { removed: true, productId: input.productId };
  }

  const count = await prisma.wishlistItem.count({ where: { userId } });
  if (count >= MAX_ITEMS_PER_USER) {
    throw new AppError(
      400,
      'WISHLIST_FULL',
      `Wishlist is full (${MAX_ITEMS_PER_USER} items). Remove some items first.`,
    );
  }

  const product = await prisma.product.findFirst({
    where: { id: input.productId, isActive: true, isDeleted: false },
    select: { id: true },
  });
  if (!product) throw new AppError(404, 'NOT_FOUND', 'Product not found');

  await prisma.wishlistItem.create({
    data: { userId, productId: input.productId },
  });
  return { added: true, productId: input.productId };
}

/**
 * List the user's wishlist with each product's current availability
 * (in stock vs out of stock based on aggregate variant stock).
 */
export async function list(userId: number) {
  const items = await prisma.wishlistItem.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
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
          averageRating: true,
          reviewCount: true,
          images: {
            where: { isPrimary: true },
            take: 1,
            select: { url: true, altText: true },
          },
          variants: { select: { stock: true, status: true } },
        },
      },
    },
  });

  return items.map((item) => {
    const inStock = item.product.variants.some(
      (v) => v.status === 'ACTIVE' && v.stock > 0,
    );
    const { variants: _variants, ...productRest } = item.product;
    return {
      id: item.id,
      productId: item.productId,
      addedAt: item.createdAt,
      product: { ...productRest, inStock },
    };
  });
}

export async function remove(userId: number, productId: number) {
  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });
  if (!existing) throw new AppError(404, 'NOT_FOUND', 'Wishlist item not found');
  await prisma.wishlistItem.delete({ where: { id: existing.id } });
}

/**
 * Move a wishlist item to the cart. Adds to cart, then deletes the wishlist
 * row in a single transaction. If cart-add fails, the wishlist row remains.
 */
export async function moveToCart(userId: number, input: MoveToCartInput) {
  const wishlistItem = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId, productId: input.productId } },
  });
  if (!wishlistItem) throw new AppError(404, 'NOT_FOUND', 'Wishlist item not found');

  const variant = await prisma.productVariant.findUnique({
    where: { id: input.variantId },
    include: { product: { select: { isActive: true, isDeleted: true } } },
  });
  if (
    !variant ||
    variant.productId !== input.productId ||
    !variant.product.isActive ||
    variant.product.isDeleted
  ) {
    throw new AppError(404, 'NOT_FOUND', 'Product or variant not found');
  }
  if (variant.status !== 'ACTIVE' || variant.stock < input.quantity) {
    throw new AppError(409, 'OUT_OF_STOCK', `Insufficient stock. Available: ${variant.stock}`);
  }

  return prisma.$transaction(async (tx) => {
    // Upsert into cart
    const existingCart = await tx.cartItem.findUnique({
      where: { userId_variantId: { userId, variantId: input.variantId } },
    });
    if (existingCart) {
      const newQty = existingCart.quantity + input.quantity;
      if (newQty > variant.stock) {
        throw new AppError(
          409,
          'OUT_OF_STOCK',
          `Cannot add. Max available: ${variant.stock}, Already in cart: ${existingCart.quantity}`,
        );
      }
      await tx.cartItem.update({
        where: { id: existingCart.id },
        data: { quantity: newQty },
      });
    } else {
      await tx.cartItem.create({
        data: {
          userId,
          productId: input.productId,
          variantId: input.variantId,
          quantity: input.quantity,
        },
      });
    }
    await tx.wishlistItem.delete({ where: { id: wishlistItem.id } });
    return { moved: true };
  });
}
