import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import { buildPaginationMeta } from '../../utils/pagination.js';
import type { PrismaClient } from '@prisma/client';
import type {
  CreateReviewInput,
  UpdateReviewInput,
  ModerateReviewInput,
} from './review.schema.js';

type Tx = Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>;

/**
 * Recompute denormalized averageRating + reviewCount over APPROVED reviews.
 * Called from create / moderate / delete inside the same transaction so the
 * product row stays consistent with the review state.
 */
async function recomputeProductRating(tx: Tx, productId: number) {
  const agg = await tx.review.aggregate({
    where: { productId, status: 'APPROVED' },
    _avg: { rating: true },
    _count: { _all: true },
  });
  await tx.product.update({
    where: { id: productId },
    data: {
      averageRating: agg._avg.rating ?? 0,
      reviewCount: agg._count._all,
    },
  });
}

// ── Customer: Create Review ─────────────────────────────────────────────────

export async function createReview(userId: number, input: CreateReviewInput) {
  const orderItem = await prisma.orderItem.findUnique({
    where: { id: input.orderItemId },
    include: { order: true },
  });
  if (!orderItem) throw new AppError(404, 'NOT_FOUND', 'Order item not found');
  if (orderItem.order.userId !== userId) {
    // 404 not 403 — IDOR-safe
    throw new AppError(404, 'NOT_FOUND', 'Order item not found');
  }
  if (orderItem.order.status !== 'DELIVERED') {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Reviews can only be left after the order is delivered',
    );
  }

  // One review per (user, product). Schema unique constraint enforces it; the
  // pre-check gives a friendly error.
  const existing = await prisma.review.findUnique({
    where: { userId_productId: { userId, productId: orderItem.productId } },
  });
  if (existing) {
    throw new AppError(409, 'CONFLICT', 'You have already reviewed this product');
  }

  return prisma.$transaction(async (tx) => {
    const review = await tx.review.create({
      data: {
        userId,
        productId: orderItem.productId,
        orderItemId: orderItem.id,
        rating: input.rating,
        title: input.title ?? null,
        comment: input.comment ?? null,
        status: 'PENDING',
      },
    });

    if (input.imageUrls && input.imageUrls.length > 0) {
      const ids = input.imagePublicIds ?? [];
      await tx.reviewImage.createMany({
        data: input.imageUrls.map((url, idx) => ({
          reviewId: review.id,
          url,
          cloudinaryId: ids[idx] ?? '',
        })),
      });
    }

    // Pending reviews don't update the product rating.
    return tx.review.findUnique({
      where: { id: review.id },
      include: { images: true },
    });
  });
}

// ── Customer: Update Own Review ─────────────────────────────────────────────

export async function updateReview(userId: number, reviewId: number, input: UpdateReviewInput) {
  const review = await prisma.review.findFirst({ where: { id: reviewId, userId } });
  if (!review) throw new AppError(404, 'NOT_FOUND', 'Review not found');
  // Editing returns review to PENDING — admin must re-approve.
  return prisma.$transaction(async (tx) => {
    const updated = await tx.review.update({
      where: { id: reviewId },
      data: {
        ...(input.rating !== undefined && { rating: input.rating }),
        ...(input.title !== undefined && { title: input.title }),
        ...(input.comment !== undefined && { comment: input.comment }),
        status: 'PENDING',
      },
    });
    await recomputeProductRating(tx, review.productId);
    return updated;
  });
}

// ── Customer: Delete Own Review ─────────────────────────────────────────────

export async function deleteReview(userId: number, reviewId: number) {
  const review = await prisma.review.findFirst({ where: { id: reviewId, userId } });
  if (!review) throw new AppError(404, 'NOT_FOUND', 'Review not found');
  await prisma.$transaction(async (tx) => {
    await tx.review.delete({ where: { id: reviewId } });
    await recomputeProductRating(tx, review.productId);
  });
}

// ── Public: List Approved Reviews for a Product ─────────────────────────────

export async function listProductReviews(productId: number, page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where: { productId, status: 'APPROVED' },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true } },
        images: { select: { id: true, url: true } },
      },
    }),
    prisma.review.count({ where: { productId, status: 'APPROVED' } }),
  ]);
  return { reviews, pagination: buildPaginationMeta(total, page, limit) };
}

// ── Customer: My Reviews ────────────────────────────────────────────────────

export async function listMyReviews(userId: number, page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where: { userId },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        product: { select: { id: true, name: true, slug: true } },
        images: { select: { id: true, url: true } },
      },
    }),
    prisma.review.count({ where: { userId } }),
  ]);
  return { reviews, pagination: buildPaginationMeta(total, page, limit) };
}

// ── Admin: List All Reviews ─────────────────────────────────────────────────

export async function adminListReviews(
  filters: { status?: 'PENDING' | 'APPROVED' | 'REJECTED' },
  page = 1,
  limit = 20,
) {
  const skip = (page - 1) * limit;
  const where = filters.status ? { status: filters.status } : {};
  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true } },
        product: { select: { id: true, name: true } },
        images: { select: { id: true, url: true } },
      },
    }),
    prisma.review.count({ where }),
  ]);
  return { reviews, pagination: buildPaginationMeta(total, page, limit) };
}

// ── Admin: Moderate ─────────────────────────────────────────────────────────

export async function moderateReview(reviewId: number, input: ModerateReviewInput) {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) throw new AppError(404, 'NOT_FOUND', 'Review not found');

  return prisma.$transaction(async (tx) => {
    const updated = await tx.review.update({
      where: { id: reviewId },
      data: { status: input.status },
    });
    await recomputeProductRating(tx, review.productId);
    return updated;
  });
}
