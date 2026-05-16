import type { Request, Response } from 'express';
import * as variantService from './variant.service.js';

export async function create(req: Request, res: Response) {
  const variant = await variantService.createVariant(req.body);
  res.status(201).json({ success: true, data: variant });
}

export async function update(req: Request, res: Response) {
  const variantId = Number(req.params['id']);
  const variant = await variantService.updateVariant(variantId, req.body);
  res.json({ success: true, data: variant });
}

export async function remove(req: Request, res: Response) {
  const variantId = Number(req.params['id']);
  await variantService.deleteVariant(variantId);
  res.json({ success: true, data: { message: 'Variant discontinued' } });
}

export async function adjustStock(req: Request, res: Response) {
  const variantId = Number(req.params['id']);
  const delta = Number(req.body?.delta);
  const reason = (req.body?.reason as string | undefined) ?? null;
  const variant = await variantService.adjustStock(variantId, delta, reason);
  res.json({ success: true, data: variant });
}
