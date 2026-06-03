import bcrypt from 'bcryptjs';
import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import { buildPaginationMeta } from '../../utils/pagination.js';
import type { Prisma, Role } from '@prisma/client';

// Matches the cost factor used by the auth module so admin-created accounts are
// hashed identically to self-registered ones.
const BCRYPT_COST = 12;

// Single source of truth for the safe (non-secret) user shape returned to admins.
const ADMIN_USER_SELECT = {
  id: true,
  email: true,
  name: true,
  phone: true,
  role: true,
  isVerified: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export async function listUsers(filters: { role?: Role; q?: string }, page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  const where: Prisma.UserWhereInput = { isDeleted: false };
  if (filters.role) where.role = filters.role;
  if (filters.q) {
    where.OR = [
      { email: { contains: filters.q } },
      { name: { contains: filters.q } },
    ];
  }
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        isVerified: true,
        lockedUntil: true,
        failedLoginAttempts: true,
        createdAt: true,
      },
    }),
    prisma.user.count({ where }),
  ]);
  return { users, pagination: buildPaginationMeta(total, page, limit) };
}

export async function updateUserRole(_actorId: number, targetId: number, newRole: Role) {
  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target || target.isDeleted) throw new AppError(404, 'NOT_FOUND', 'User not found');

  // Prevent demoting the last active ADMIN
  if (target.role === 'ADMIN' && newRole !== 'ADMIN') {
    const otherAdmins = await prisma.user.count({
      where: { role: 'ADMIN', isDeleted: false, id: { not: targetId } },
    });
    if (otherAdmins === 0) {
      throw new AppError(
        400,
        'INVALID_REQUEST',
        'Cannot demote the last admin — promote another user first',
      );
    }
  }

  return prisma.user.update({
    where: { id: targetId },
    data: { role: newRole },
    select: { id: true, email: true, name: true, role: true },
  });
}

// ── Create user (admin) ──────────────────────────────────────────────────────

export interface CreateUserData {
  name: string;
  email: string;
  phone?: string | null;
  role: Role;
  password: string;
  isVerified: boolean;
}

export async function createUser(data: CreateUserData) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    throw new AppError(409, 'CONFLICT', 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(data.password, BCRYPT_COST);

  return prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      name: data.name,
      phone: data.phone ?? null,
      role: data.role,
      isVerified: data.isVerified,
    },
    select: ADMIN_USER_SELECT,
  });
}

// ── Update user (admin) ──────────────────────────────────────────────────────

export interface UpdateUserData {
  name?: string;
  email?: string;
  phone?: string | null;
  role?: Role;
  isVerified?: boolean;
}

export async function updateUser(_actorId: number, targetId: number, data: UpdateUserData) {
  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target || target.isDeleted) throw new AppError(404, 'NOT_FOUND', 'User not found');

  // Email change → enforce uniqueness up front for a clean 409 instead of a
  // raw Prisma P2002.
  if (data.email && data.email !== target.email) {
    const dup = await prisma.user.findUnique({ where: { email: data.email } });
    if (dup) throw new AppError(409, 'CONFLICT', 'An account with this email already exists');
  }

  // Never strand the panel — block demoting the last active ADMIN.
  if (data.role && target.role === 'ADMIN' && data.role !== 'ADMIN') {
    const otherAdmins = await prisma.user.count({
      where: { role: 'ADMIN', isDeleted: false, id: { not: targetId } },
    });
    if (otherAdmins === 0) {
      throw new AppError(
        400,
        'INVALID_REQUEST',
        'Cannot demote the last admin — promote another user first',
      );
    }
  }

  return prisma.user.update({
    where: { id: targetId },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.email !== undefined && { email: data.email }),
      ...(data.phone !== undefined && { phone: data.phone }),
      ...(data.role !== undefined && { role: data.role }),
      ...(data.isVerified !== undefined && { isVerified: data.isVerified }),
    },
    select: ADMIN_USER_SELECT,
  });
}

// ── Soft-delete user (admin) ─────────────────────────────────────────────────

/**
 * Standard soft-delete: flag the row, scrub PII (so the unique email frees up
 * for a future signup), and revoke active sessions so the account can no longer
 * authenticate. Mirrors the customer-initiated `softDeleteAccount` so both paths
 * leave the DB in the same state.
 */
export async function softDeleteUser(actorId: number, targetId: number) {
  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target || target.isDeleted) throw new AppError(404, 'NOT_FOUND', 'User not found');

  if (target.id === actorId) {
    throw new AppError(400, 'INVALID_REQUEST', 'You cannot delete your own account');
  }

  if (target.role === 'ADMIN') {
    const otherAdmins = await prisma.user.count({
      where: { role: 'ADMIN', isDeleted: false, id: { not: targetId } },
    });
    if (otherAdmins === 0) {
      throw new AppError(
        400,
        'INVALID_REQUEST',
        'Cannot delete the last admin — promote another user first',
      );
    }
  }

  const scrubbedEmail = `deleted+${target.id}@quickxkart.invalid`;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: targetId },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
        email: scrubbedEmail,
        phone: null,
        passwordHash: null,
        emailVerifyOtp: null,
        emailVerifyOtpExpiry: null,
        resetPasswordOtp: null,
        resetPasswordOtpExpiry: null,
      },
    }),
    prisma.refreshToken.updateMany({
      where: { userId: targetId, revoked: false },
      data: { revoked: true },
    }),
    prisma.cartItem.deleteMany({ where: { userId: targetId } }),
    prisma.wishlistItem.deleteMany({ where: { userId: targetId } }),
  ]);

  return { deleted: true };
}

/**
 * Guard used by the admin address endpoints — 404 if the target user doesn't
 * exist or was soft-deleted, so we never attach an address to a ghost account
 * (which would otherwise surface as a raw FK error).
 */
export async function ensureActiveUser(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, isDeleted: true },
  });
  if (!user || user.isDeleted) throw new AppError(404, 'NOT_FOUND', 'User not found');
}
