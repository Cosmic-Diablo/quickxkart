import type { Request, Response } from 'express';
import * as productService from './product.service.js';
import { searchProducts } from '../../services/search.service.js';

// ── GET /products ───────────────────────────────────────────────────────────

export async function list(req: Request, res: Response) {
  console.log('listProducts req.query:', req.query);
  const result = await productService.listProducts(req.query as never);
  res.json({ success: true, data: result.products, pagination: result.pagination });
}

// ── GET /products/search?q= ─────────────────────────────────────────────────

export async function search(req: Request, res: Response) {
  const { q, page, limit } = req.query as unknown as { q: string; page: number; limit: number };
  const result = await searchProducts(q, page, limit);
  res.json({ success: true, data: result.results, pagination: result.pagination });
}

// ── GET /products/featured ──────────────────────────────────────────────────

export async function featured(req: Request, res: Response) {
  const limit = req.query['limit'] ? Number(String(req.query['limit'])) : 20;
  const products = await productService.getFeaturedProducts(limit);
  res.json({ success: true, data: products });
}

// ── GET /products/:slug ─────────────────────────────────────────────────────

export async function getBySlug(req: Request, res: Response) {
  const product = await productService.getProductBySlug(String(req.params['slug']));
  res.json({ success: true, data: product });
}

// ── POST /products (Admin) ──────────────────────────────────────────────────

export async function create(req: Request, res: Response) {
  const product = await productService.createProduct(req.body);
  res.status(201).json({ success: true, data: product });
}

// ── PATCH /products/:id (Admin) ─────────────────────────────────────────────

export async function update(req: Request, res: Response) {
  const productId = Number(req.params['id']);
  const product = await productService.updateProduct(productId, req.body);
  res.json({ success: true, data: product });
}

// ── DELETE /products/:id (Admin) ────────────────────────────────────────────

export async function remove(req: Request, res: Response) {
  const productId = Number(req.params['id']);
  await productService.deleteProduct(productId);
  res.json({ success: true, data: { message: 'Product deleted' } });
}
