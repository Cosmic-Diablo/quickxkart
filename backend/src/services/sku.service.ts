import { prisma } from '../config/db.js';
import { VariantStatus } from '@prisma/client';
import { AppError } from '../middleware/errorHandler.js';
import type { PrismaClient } from '@prisma/client';

type Tx =
  | PrismaClient
  | Omit<
      PrismaClient,
      '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'
    >;

/**
 * SKU State Machine — manages stock levels for product variants.
 *
 * All stock operations MUST run inside Prisma transactions to prevent oversell.
 * Automatic status transition: stock reaches 0 → OUT_OF_STOCK.
 */

/**
 * Reserve stock against a transaction client. Use this from inside a
 * `prisma.$transaction(async tx => ...)` callback so the decrement participates
 * in the parent transaction's atomicity.
 */
export async function reserveStockInTx(
  tx: Tx,
  variantId: number,
  quantity: number,
) {
  const variant = await tx.productVariant.findUnique({ where: { id: variantId } });
  if (!variant) {
    throw new AppError(404, 'NOT_FOUND', 'Product variant not found');
  }
  if (variant.stock < quantity) {
    throw new AppError(
      409,
      'OUT_OF_STOCK',
      `Insufficient stock for SKU ${variant.sku}. Available: ${variant.stock}, Requested: ${quantity}`,
    );
  }
  const newStock = variant.stock - quantity;
  return tx.productVariant.update({
    where: { id: variantId },
    data: {
      stock: { decrement: quantity },
      status: newStock === 0 ? VariantStatus.OUT_OF_STOCK : VariantStatus.ACTIVE,
    },
  });
}

/**
 * Standalone reserve — wraps reserveStockInTx in its own transaction.
 * Prefer reserveStockInTx when called from within a parent transaction.
 */
export async function reserveStock(variantId: number, quantity: number) {
  return prisma.$transaction((tx) => reserveStockInTx(tx, variantId, quantity));
}

/**
 * Release stock when an order is cancelled. Sets status back to ACTIVE if
 * variant was OUT_OF_STOCK; preserves DISCONTINUED.
 */
export async function releaseStockInTx(
  tx: Tx,
  variantId: number,
  quantity: number,
) {
  const variant = await tx.productVariant.findUnique({ where: { id: variantId } });
  if (!variant) return;
  return tx.productVariant.update({
    where: { id: variantId },
    data: {
      stock: { increment: quantity },
      status:
        variant.status === VariantStatus.DISCONTINUED
          ? VariantStatus.DISCONTINUED
          : VariantStatus.ACTIVE,
    },
  });
}

export async function releaseStock(variantId: number, quantity: number) {
  return prisma.$transaction((tx) => releaseStockInTx(tx, variantId, quantity));
}
