import { prisma } from '../../config/db.js';

function startOfDay(d = new Date()) {
  const r = new Date(d);
  r.setHours(0, 0, 0, 0);
  return r;
}

function startOfWeek(d = new Date()) {
  const r = startOfDay(d);
  const day = r.getDay(); // 0=Sun
  const diff = day === 0 ? 6 : day - 1; // Mon-start week
  r.setDate(r.getDate() - diff);
  return r;
}

export async function getDashboardStats() {
  const now = new Date();
  const today = startOfDay(now);
  const weekStart = startOfWeek(now);

  const paidWhere = (gte?: Date) => ({
    paymentStatus: 'PAID' as const,
    ...(gte ? { createdAt: { gte } } : {}),
  });

  const [
    revenueToday,
    revenueWeek,
    revenueTotal,
    ordersToday,
    ordersWeek,
    ordersTotal,
    customersTotal,
    productsTotal,
    pendingOrders,
    recentOrders,
    lowStockCount
  ] = await Promise.all([
    prisma.order.aggregate({ where: paidWhere(today), _sum: { total: true } }),
    prisma.order.aggregate({ where: paidWhere(weekStart), _sum: { total: true } }),
    prisma.order.aggregate({ where: paidWhere(), _sum: { total: true } }),
    prisma.order.count({ where: { createdAt: { gte: today } } }),
    prisma.order.count({ where: { createdAt: { gte: weekStart } } }),
    prisma.order.count(),
    prisma.user.count({ where: { isDeleted: false, role: 'CUSTOMER' } }),
    prisma.product.count({ where: { isDeleted: false } }),
    // Real "awaiting fulfilment" count — every order not yet delivered,
    // cancelled, or refunded. COD orders are created CONFIRMED (not PENDING),
    // so the old last-10 `status==='PENDING'` filter always read 0.
    prisma.order.count({
      where: { status: { in: ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED'] } },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        user: { select: { id: true, email: true, name: true } },
        items: { select: { productName: true, quantity: true, total: true } },
        _count: { select: { items: true } },
      }
    }),
    prisma.productVariant.count({
      where: { stock: { lt: 10 }, status: { not: 'DISCONTINUED' } }
    })
  ]);

  return {
    totals: {
      orders: ordersTotal,
      revenue: revenueTotal._sum.total ?? 0,
      customers: customersTotal,
      products: productsTotal,
    },
    today: {
      orders: ordersToday,
      revenue: revenueToday._sum.total ?? 0,
    },
    weekly: {
      orders: ordersWeek,
      revenue: revenueWeek._sum.total ?? 0,
    },
    pending: {
      orders: pendingOrders,
    },
    recentOrders,
    lowStockCount
  };
}
