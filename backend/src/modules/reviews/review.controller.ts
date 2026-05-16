import type { Request, Response } from 'express';
import { AppError } from '../../middleware/errorHandler.js';
import * as reviewService from './review.service.js';

export async function createReview(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const review = await reviewService.createReview(req.user.id, req.body);
  res.status(201).json({ success: true, data: review });
}

export async function listProductReviews(req: Request, res: Response) {
  const productId = Number(req.params['productId']);
  if (!Number.isInteger(productId) || productId <= 0) {
    throw new AppError(400, 'INVALID_REQUEST', 'Invalid product id');
  }
  const page = Number(req.query['page'] ?? 1);
  const limit = Number(req.query['limit'] ?? 20);
  const result = await reviewService.listProductReviews(productId, page, limit);
  res.json({ success: true, data: result.reviews, pagination: result.pagination });
}

export async function listMyReviews(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const page = Number(req.query['page'] ?? 1);
  const limit = Number(req.query['limit'] ?? 20);
  const result = await reviewService.listMyReviews(req.user.id, page, limit);
  res.json({ success: true, data: result.reviews, pagination: result.pagination });
}

export async function updateReview(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'INVALID_REQUEST', 'Invalid review id');
  }
  const review = await reviewService.updateReview(req.user.id, id, req.body);
  res.json({ success: true, data: review });
}

export async function deleteReview(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'INVALID_REQUEST', 'Invalid review id');
  }
  await reviewService.deleteReview(req.user.id, id);
  res.json({ success: true, data: { deleted: true } });
}

// ── Admin ───────────────────────────────────────────────────────────────────

export async function adminListReviews(req: Request, res: Response) {
  const status = req.query['status'] as 'PENDING' | 'APPROVED' | 'REJECTED' | undefined;
  const page = Number(req.query['page'] ?? 1);
  const limit = Number(req.query['limit'] ?? 20);
  const result = await reviewService.adminListReviews({ status }, page, limit);
  res.json({ success: true, data: result.reviews, pagination: result.pagination });
}

export async function moderateReview(req: Request, res: Response) {
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'INVALID_REQUEST', 'Invalid review id');
  }
  const review = await reviewService.moderateReview(id, req.body);
  res.json({ success: true, data: review });
}
