import type { Request, Response } from 'express';
import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import { buildPaginationMeta } from '../../utils/pagination.js';
import {
  adminUpdateOrderStatus,
  adminSetOrderPayment,
  adminUpdateOrderAddress,
} from '../orders/order.service.js';
import { getDashboardStats } from './admin.dashboard.service.js';
import {
  listUsers as listUsersService,
  updateUserRole as updateUserRoleService,
  createUser as createUserService,
  updateUser as updateUserService,
  softDeleteUser as softDeleteUserService,
  ensureActiveUser,
} from './admin.users.service.js';
import {
  listAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} from '../users/user.service.js';
import { createAddressSchema, updateAddressSchema } from '../users/user.schema.js';
import type { OrderStatus, Prisma, Role } from '@prisma/client';
import { z } from 'zod';

// ── GET /admin/orders ───────────────────────────────────────────────────────

export async function listAllOrders(req: Request, res: Response) {
  const page = req.query['page'] ? Number(req.query['page']) : 1;
  const limit = req.query['limit'] ? Number(req.query['limit']) : 20;
  const status = req.query['status'] as string | undefined;
  const skip = (page - 1) * limit;

  const where: Prisma.OrderWhereInput = status
    ? { status: status as OrderStatus }
    : {};

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, email: true, name: true } },
        // Full shipping address so the admin can view/correct delivery info.
        address: true,
        items: {
          select: {
            productName: true,
            quantity: true,
            total: true,
            // slug so the admin UI can link each line to its product page.
            product: { select: { slug: true } },
          },
        },
        _count: { select: { items: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  res.json({
    success: true,
    data: orders,
    pagination: buildPaginationMeta(total, page, limit),
  });
}

// ── PATCH /admin/orders/:id/status ──────────────────────────────────────────

const updateOrderStatusSchema = z.object({
  status: z.enum([
    'PENDING',
    'CONFIRMED',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
    'REFUNDED',
  ]),
  notes: z.string().max(500).optional().nullable(),
  trackingNumber: z.string().max(120).optional().nullable(),
  trackingUrl: z.string().url().max(500).optional().nullable(),
  cancellationReason: z.string().max(500).optional().nullable(),
});

export async function updateOrderStatus(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const orderId = Number(req.params['id']);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    throw new AppError(400, 'INVALID_REQUEST', 'Invalid order id');
  }
  const parsed = updateOrderStatusSchema.parse(req.body);

  const updated = await adminUpdateOrderStatus(
    orderId,
    parsed.status,
    req.user.id,
    {
      notes: parsed.notes ?? null,
      extras: {
        trackingNumber: parsed.trackingNumber ?? null,
        trackingUrl: parsed.trackingUrl ?? null,
        cancellationReason: parsed.cancellationReason ?? null,
      },
    },
  );

  res.json({ success: true, data: updated });
}

// ── PATCH /admin/orders/:id/payment ─────────────────────────────────────────
// Independent payment axis — lets an admin mark any order Paid/Unpaid OUT OF
// SEQUENCE (without advancing the fulfillment status). Funnels through the same
// idempotent setter as COD-on-delivery and (future) Razorpay.

const updateOrderPaymentSchema = z.object({
  paymentStatus: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED']),
});

export async function updateOrderPayment(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const orderId = Number(req.params['id']);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    throw new AppError(400, 'INVALID_REQUEST', 'Invalid order id');
  }
  const parsed = updateOrderPaymentSchema.parse(req.body);
  const updated = await adminSetOrderPayment(orderId, parsed.paymentStatus, req.user.id);
  res.json({ success: true, data: updated });
}

// ── GET /admin/dashboard/stats ──────────────────────────────────────────────

export async function dashboardStats(_req: Request, res: Response) {
  const stats = await getDashboardStats();
  res.json({ success: true, data: stats });
}

// ── GET /admin/users ────────────────────────────────────────────────────────

export async function listUsers(req: Request, res: Response) {
  const role = req.query['role'] as Role | undefined;
  const q = (req.query['q'] as string | undefined) ?? undefined;
  const page = Number(req.query['page'] ?? 1);
  const limit = Number(req.query['limit'] ?? 20);
  const result = await listUsersService({ role, q }, page, limit);
  res.json({ success: true, data: result.users, pagination: result.pagination });
}

const updateRoleSchema = z.object({ role: z.enum(['CUSTOMER', 'ADMIN']) });

export async function updateUserRole(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const targetId = Number(req.params['id']);
  if (!Number.isInteger(targetId) || targetId <= 0) {
    throw new AppError(400, 'INVALID_REQUEST', 'Invalid user id');
  }
  const parsed = updateRoleSchema.parse(req.body);
  const user = await updateUserRoleService(req.user.id, targetId, parsed.role);
  res.json({ success: true, data: user });
}

// ── User CRUD (admin) ────────────────────────────────────────────────────────

const phoneSchema = z
  .string()
  .regex(/^[6-9]\d{9}$/, 'Invalid Indian mobile number');

const createUserSchema = z.object({
  name: z.string().min(2, 'Name is required').max(100).trim(),
  email: z.string().email('Invalid email').max(255).trim().toLowerCase(),
  phone: phoneSchema.optional().nullable(),
  role: z.enum(['CUSTOMER', 'ADMIN']).optional().default('CUSTOMER'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
  // Admin-created accounts are trusted by default — no email round-trip needed.
  isVerified: z.boolean().optional().default(true),
});

const updateUserSchema = z.object({
  name: z.string().min(2).max(100).trim().optional(),
  email: z.string().email('Invalid email').max(255).trim().toLowerCase().optional(),
  phone: phoneSchema.optional().nullable(),
  role: z.enum(['CUSTOMER', 'ADMIN']).optional(),
  isVerified: z.boolean().optional(),
});

function parseId(value: unknown, label = 'id'): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'INVALID_REQUEST', `Invalid ${label}`);
  }
  return id;
}

// POST /admin/users
export async function createUser(req: Request, res: Response) {
  const parsed = createUserSchema.parse(req.body);
  const user = await createUserService(parsed);
  res.status(201).json({ success: true, data: user });
}

// PATCH /admin/users/:id
export async function updateUser(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const targetId = parseId(req.params['id'], 'user id');
  const parsed = updateUserSchema.parse(req.body);
  const user = await updateUserService(req.user.id, targetId, parsed);
  res.json({ success: true, data: user });
}

// DELETE /admin/users/:id
export async function deleteUser(req: Request, res: Response) {
  if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  const targetId = parseId(req.params['id'], 'user id');
  const result = await softDeleteUserService(req.user.id, targetId);
  res.json({ success: true, data: result });
}

// ── User Address Management (admin) ──────────────────────────────────────────

// GET /admin/users/:id/addresses
export async function listUserAddresses(req: Request, res: Response) {
  const userId = parseId(req.params['id'], 'user id');
  await ensureActiveUser(userId);
  const addresses = await listAddresses(userId);
  res.json({ success: true, data: addresses });
}

// POST /admin/users/:id/addresses
export async function createUserAddress(req: Request, res: Response) {
  const userId = parseId(req.params['id'], 'user id');
  await ensureActiveUser(userId);
  const parsed = createAddressSchema.parse(req.body);
  const address = await createAddress(userId, parsed);
  res.status(201).json({ success: true, data: address });
}

// PATCH /admin/users/:userId/addresses/:addressId
export async function updateUserAddress(req: Request, res: Response) {
  const userId = parseId(req.params['userId'], 'user id');
  const addressId = parseId(req.params['addressId'], 'address id');
  const parsed = updateAddressSchema.parse(req.body);
  const address = await updateAddress(addressId, userId, parsed);
  res.json({ success: true, data: address });
}

// DELETE /admin/users/:userId/addresses/:addressId
export async function deleteUserAddress(req: Request, res: Response) {
  const userId = parseId(req.params['userId'], 'user id');
  const addressId = parseId(req.params['addressId'], 'address id');
  await deleteAddress(addressId, userId);
  res.json({ success: true, data: { deleted: true } });
}

// ── PATCH /admin/orders/:id/address ──────────────────────────────────────────

// Reuse the saved-address shape but make every field optional — an admin may
// correct just one line. `isDefault` is accepted and ignored (order addresses
// have no "default" semantics).
const orderAddressSchema = createAddressSchema.partial();

export async function updateOrderAddress(req: Request, res: Response) {
  const orderId = parseId(req.params['id'], 'order id');
  const parsed = orderAddressSchema.parse(req.body);
  const order = await adminUpdateOrderAddress(orderId, parsed);
  res.json({ success: true, data: order });
}

// ── GET /admin/products/low-stock ───────────────────────────────────────────

export async function getLowStockProducts(req: Request, res: Response) {
  const threshold = req.query['threshold'] ? Number(req.query['threshold']) : 10;

  const variants = await prisma.productVariant.findMany({
    where: {
      stock: { lt: threshold },
      status: { not: 'DISCONTINUED' },
    },
    orderBy: { stock: 'asc' },
    include: {
      product: { select: { id: true, name: true, slug: true } },
    },
  });

  res.json({ success: true, data: variants });
}
