import { prisma } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * IDOR prevention helpers.
 * Always returns 404 (never 403) to prevent resource enumeration.
 *
 * Use in every controller that accesses a resource by ID.
 * Never trust that a resource belongs to a user just because they're logged in.
 */

export async function assertOrderOwnership(orderId: number, userId: number) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
  });
  if (!order) {
    throw new AppError(404, 'NOT_FOUND', 'Order not found');
  }
  return order;
}

export async function assertCartOwnership(cartItemId: number, userId: number) {
  const item = await prisma.cartItem.findFirst({
    where: { id: cartItemId, userId },
  });
  if (!item) {
    throw new AppError(404, 'NOT_FOUND', 'Cart item not found');
  }
  return item;
}

export async function assertAddressOwnership(
  addressId: number,
  userId: number,
) {
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });
  if (!address) {
    throw new AppError(404, 'NOT_FOUND', 'Address not found');
  }
  return address;
}
