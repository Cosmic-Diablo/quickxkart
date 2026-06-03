import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/api/admin.api';
import { queryKeys } from '@/hooks/queryKeys';
import { formatINR, formatINRCompact, formatDate } from '@/lib/formatters';
import { StatsCard, DataTable, type Column } from '@/components/admin';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import type { Order } from '@/types/order';

const ORDER_STATUS_VARIANT: Record<string, 'gold' | 'magenta' | 'success' | 'error' | 'warning' | 'default'> = {
  PENDING: 'gold',
  CONFIRMED: 'default',
  PROCESSING: 'magenta',
  SHIPPED: 'magenta',
  DELIVERED: 'success',
  CANCELLED: 'error',
  REFUNDED: 'warning',
};

const recentOrderColumns: Column<Order>[] = [
  {
    key: 'id',
    header: 'Order #',
    render: (row) => <span className="font-[family-name:var(--font-label)] text-white">#{row.id}</span>,
    sortValue: (row) => row.id,
    width: '100px',
  },
  {
    key: 'date',
    header: 'Date',
    render: (row) => formatDate(row.createdAt),
    sortValue: (row) => new Date(row.createdAt).getTime(),
  },
  {
    key: 'status',
    header: 'Status',
    render: (row) => (
      <Badge variant={ORDER_STATUS_VARIANT[row.status] ?? 'default'} pill>
        {row.status}
      </Badge>
    ),
    sortValue: (row) => row.status,
  },
  {
    key: 'items',
    header: 'Items',
    render: (row) => row.items.length,
    sortValue: (row) => row.items.length,
    align: 'center',
  },
  {
    key: 'total',
    header: 'Total',
    render: (row) => <span className="text-white">{formatINR(row.total)}</span>,
    sortValue: (row) => row.total,
    align: 'right',
  },
];

/**
 * AdminDashboard — overview page with 4 StatsCards and a recent orders table.
 */
export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: queryKeys.admin.dashboard,
    queryFn: () => adminApi.dashboardStats(),
  });

  const { data: lowStockProducts } = useQuery({
    queryKey: queryKeys.admin.lowStock,
    queryFn: () => adminApi.lowStockProducts(),
  });

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Spinner size="lg" label="Loading dashboard" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-editorial)] text-2xl font-semibold text-white">
          Dashboard
        </h1>
        <p className="mt-1 text-[14px] text-[color:var(--color-text-secondary)]">
          Overview of your store performance
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatsCard
          title="Total Customers"
          value={String(stats?.totals.customers ?? 0)}
          icon={<CustomersIcon />}
          description="Registered customer accounts"
        />
        <StatsCard
          title="Today's Orders"
          value={String(stats?.today.orders ?? 0)}
          icon={<OrdersIcon />}
          description={stats ? `Revenue: ${formatINR(stats.today.revenue)}` : undefined}
        />
        <StatsCard
          title="Weekly Revenue"
          value={stats ? formatINRCompact(stats.weekly.revenue) : '—'}
          icon={<RevenueIcon />}
          description={stats ? `${stats.weekly.orders} orders this week` : undefined}
        />
        <StatsCard
          title="Low Stock"
          value={String(lowStockProducts?.length ?? stats?.lowStockCount ?? 0)}
          icon={<AlertIcon />}
          description="Products below threshold"
        />
        <StatsCard
          title="Pending Orders"
          value={String(stats?.pending.orders ?? 0)}
          icon={<ClockIcon />}
          description="Awaiting fulfilment"
        />
      </div>

      {/* Recent Orders */}
      <div className="space-y-4">
        <h2 className="font-[family-name:var(--font-editorial)] text-lg font-semibold text-white">
          Recent Orders
        </h2>
        <DataTable
          columns={recentOrderColumns}
          data={stats?.recentOrders ?? []}
          rowKey={(row) => row.id}
          emptyMessage="No recent orders"
        />
      </div>
    </div>
  );
}

// ─── Inline Icons ─────────────────────────────────────────────────

function OrdersIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

function RevenueIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function CustomersIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
