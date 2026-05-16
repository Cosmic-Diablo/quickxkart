import type { Request, Response } from 'express';
import * as categoryService from './category.service.js';

export async function getTree(_req: Request, res: Response) {
  const categories = await categoryService.getCategoryTree();
  res.json({ success: true, data: categories });
}

export async function getBySlug(req: Request, res: Response) {
  const page = req.query['page'] ? Number(String(req.query['page'])) : 1;
  const limit = req.query['limit'] ? Number(String(req.query['limit'])) : 20;
  const result = await categoryService.getCategoryBySlug(String(req.params['slug']), page, limit);
  res.json({
    success: true,
    data: { category: result.category, products: result.products },
    pagination: result.pagination,
  });
}

export async function create(req: Request, res: Response) {
  const category = await categoryService.createCategory(req.body);
  res.status(201).json({ success: true, data: category });
}

export async function update(req: Request, res: Response) {
  const categoryId = Number(req.params['id']);
  const category = await categoryService.updateCategory(categoryId, req.body);
  res.json({ success: true, data: category });
}

export async function remove(req: Request, res: Response) {
  const categoryId = Number(req.params['id']);
  await categoryService.deleteCategory(categoryId);
  res.json({ success: true, data: { message: 'Category deactivated' } });
}
