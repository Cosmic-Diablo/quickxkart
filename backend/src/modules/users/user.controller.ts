import type { Request, Response } from 'express';
import * as userService from './user.service.js';

// ── GET /users/me ───────────────────────────────────────────────────────────

export async function getProfile(req: Request, res: Response) {
  const user = await userService.getProfile(req.user!.id);
  res.json({ success: true, data: user });
}

// ── PATCH /users/me ─────────────────────────────────────────────────────────

export async function updateProfile(req: Request, res: Response) {
  const user = await userService.updateProfile(req.user!.id, req.body);
  res.json({ success: true, data: user });
}

// ── GET /users/me/addresses ─────────────────────────────────────────────────

export async function listAddresses(req: Request, res: Response) {
  const addresses = await userService.listAddresses(req.user!.id);
  res.json({ success: true, data: addresses });
}

// ── POST /users/me/addresses ────────────────────────────────────────────────

export async function createAddress(req: Request, res: Response) {
  const address = await userService.createAddress(req.user!.id, req.body);
  res.status(201).json({ success: true, data: address });
}

// ── PATCH /users/me/addresses/:id ───────────────────────────────────────────

export async function updateAddress(req: Request, res: Response) {
  const addressId = Number(req.params['id']);
  const address = await userService.updateAddress(
    addressId,
    req.user!.id,
    req.body,
  );
  res.json({ success: true, data: address });
}

// ── DELETE /users/me/addresses/:id ──────────────────────────────────────────

export async function deleteAddress(req: Request, res: Response) {
  const addressId = Number(req.params['id']);
  await userService.deleteAddress(addressId, req.user!.id);
  res.json({ success: true, data: { message: 'Address deleted' } });
}

export async function exportMyData(req: Request, res: Response) {
  const data = await userService.exportMyData(req.user!.id);
  res.setHeader('Content-Disposition', 'attachment; filename="my-data.json"');
  res.setHeader('Content-Type', 'application/json');
  res.send(JSON.stringify(data, null, 2));
}

export async function softDeleteAccount(req: Request, res: Response) {
  const result = await userService.softDeleteAccount(req.user!.id);
  res.clearCookie('refreshToken', { path: '/api/v1/auth' });
  res.json({ success: true, data: result });
}
