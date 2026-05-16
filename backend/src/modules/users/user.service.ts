import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import type {
  UpdateProfileInput,
  CreateAddressInput,
  UpdateAddressInput,
} from './user.schema.js';

// ── Profile ─────────────────────────────────────────────────────────────────

export async function getProfile(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId, isDeleted: false },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      role: true,
      isVerified: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new AppError(404, 'NOT_FOUND', 'User not found');
  }

  return user;
}

export async function updateProfile(userId: number, data: UpdateProfileInput) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.phone !== undefined && { phone: data.phone }),
    },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      role: true,
      isVerified: true,
      updatedAt: true,
    },
  });

  return user;
}

// ── Addresses ───────────────────────────────────────────────────────────────

export async function listAddresses(userId: number) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: 'desc' }, { id: 'desc' }],
  });
}

export async function createAddress(userId: number, data: CreateAddressInput) {
  // If setting as default, unset previous default
  if (data.isDefault) {
    await prisma.address.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });
  }

  return prisma.address.create({
    data: {
      userId,
      label: data.label ?? null,
      type: data.type ?? 'HOME',
      fullName: data.fullName,
      phone: data.phone,
      line1: data.line1,
      line2: data.line2 ?? null,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      isDefault: data.isDefault ?? false,
    },
  });
}

export async function updateAddress(
  addressId: number,
  userId: number,
  data: UpdateAddressInput,
) {
  // Verify ownership
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });
  if (!address) {
    throw new AppError(404, 'NOT_FOUND', 'Address not found');
  }

  // If setting as default, unset previous default
  if (data.isDefault) {
    await prisma.address.updateMany({
      where: { userId, isDefault: true, id: { not: addressId } },
      data: { isDefault: false },
    });
  }

  return prisma.address.update({
    where: { id: addressId },
    data,
  });
}

export async function deleteAddress(addressId: number, userId: number) {
  // Verify ownership
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });
  if (!address) {
    throw new AppError(404, 'NOT_FOUND', 'Address not found');
  }

  await prisma.address.delete({ where: { id: addressId } });
}

// ── Data Export (DPDPA / GDPR-style) ────────────────────────────────────────

export async function exportMyData(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      role: true,
      isVerified: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  if (!user) throw new AppError(404, 'NOT_FOUND', 'User not found');

  const [addresses, orders, reviews, wishlistItems, couponUsages] = await Promise.all([
    prisma.address.findMany({ where: { userId } }),
    prisma.order.findMany({
      where: { userId },
      include: { items: true, statusHistory: true },
    }),
    prisma.review.findMany({ where: { userId }, include: { images: true } }),
    prisma.wishlistItem.findMany({
      where: { userId },
      include: { product: { select: { id: true, name: true, slug: true } } },
    }),
    prisma.couponUsage.findMany({ where: { userId } }),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    user,
    addresses,
    orders,
    reviews,
    wishlistItems,
    couponUsages,
  };
}

// ── Soft-delete account (DPDPA-compliant PII scrub) ─────────────────────────

export async function softDeleteAccount(userId: number) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.isDeleted) throw new AppError(404, 'NOT_FOUND', 'User not found');

  const scrubbedEmail = `deleted+${user.id}@quickxkart.invalid`;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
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
      where: { userId: user.id, revoked: false },
      data: { revoked: true },
    }),
    prisma.cartItem.deleteMany({ where: { userId: user.id } }),
    prisma.wishlistItem.deleteMany({ where: { userId: user.id } }),
  ]);

  return { deleted: true };
}
