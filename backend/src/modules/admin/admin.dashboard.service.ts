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

function startOfMonth(d = new Date()) {
  const r = startOfDay(d);
  r.setDate(1);
  return r;
}

export async function getDashboardStats() {
  const now = new Date();
  const today = startOfDay(now);
  const weekStart = startOfWeek(now);
  const monthStart = startOfMonth(now);

  const paidWhere = (gte: Date) => ({
    paymentStatus: 'PAID' as const,
    createdAt: { gte },
  });

  const [
    revenueToday,
    revenueWeek,
    revenueMonth,
    ordersToday,
    ordersWeek,
    ordersMonth,
    pendingOrders,
    newUsersToday,
    newUsersWeek,
    topProducts,
  ] = await Promise.all([
    prisma.order.aggregate({ where: paidWhere(today), _sum: { total: true } }),
    prisma.order.aggregate({ where: paidWhere(weekStart), _sum: { total: true } }),
    prisma.order.aggregate({ where: paidWhere(monthStart), _sum: { total: true } }),
    prisma.order.count({ where: { createdAt: { gte: today } } }),
    prisma.order.count({ where: { createdAt: { gte: weekStart } } }),
    prisma.order.count({ where: { createdAt: { gte: monthStart } } }),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.user.count({ where: { createdAt: { gte: today }, isDeleted: false } }),
    prisma.user.count({ where: { createdAt: { gte: weekStart }, isDeleted: false } }),
    prisma.orderItem.groupBy({
      by: ['productId', 'productName'],
      _sum: { quantity: true, total: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    }),
  ]);

  return {
    revenue: {
      todayPaise: revenueToday._sum.total ?? 0,
      weekPaise: revenueWeek._sum.total ?? 0,
      monthPaise: revenueMonth._sum.total ?? 0,
    },
    orders: {
      today: ordersToday,
      week: ordersWeek,
      month: ordersMonth,
      pending: pendingOrders,
    },
    users: {
      today: newUsersToday,
      week: newUsersWeek,
    },
    topProducts: topProducts.map((p) => ({
      productId: p.productId,
      productName: p.productName,
      unitsSold: p._sum.quantity ?? 0,
      revenuePaise: p._sum.total ?? 0,
    })),
  };
}
