import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import { buildPaginationMeta } from '../../utils/pagination.js';
import type { Prisma, Role } from '@prisma/client';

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
