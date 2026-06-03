import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/api/admin.api';
import type { UpdateOrderStatusInput } from '@/api/admin.api';
import { queryKeys } from '@/hooks/queryKeys';
import { formatINR, formatDate } from '@/lib/formatters';
import { DataTable, type Column } from '@/components/admin';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { toast } from '@/store/uiStore';
import { getApiErrorMessage } from '@/api/client';
import { cn } from '@/lib/cn';
import type { Order, OrderStatus, PaymentStatus } from '@/types/order';

const ORDER_STATUSES: ReadonlyArray<{ value: string; label: string }> = [
  { value: '', label: 'All Statuses' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const STATUS_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const VARIANT_MAP: Record<string, 'gold' | 'magenta' | 'success' | 'error' | 'warning' | 'default'> = {
  PENDING: 'gold', CONFIRMED: 'default', PROCESSING: 'magenta',
  SHIPPED: 'magenta', DELIVERED: 'success', CANCELLED: 'error', REFUNDED: 'warning',
};

export default function AdminOrders() {
  const queryClient = useQueryClient();
  const [page] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.admin.orders(page, statusFilter || undefined),
    queryFn: () => adminApi.listOrders({ page, limit: 50, status: (statusFilter || undefined) as OrderStatus | undefined }),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateOrderStatusInput }) => adminApi.updateOrderStatus(id, input),
    onSuccess: () => { toast.success('Status updated'); queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] }); queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard }); },
    onError: (err) => toast.error('Update failed', getApiErrorMessage(err)),
  });

  // Independent payment axis — mark Paid/Unpaid OUT OF SEQUENCE (no status change).
  const updatePaymentMut = useMutation({
    mutationFn: ({ id, paymentStatus }: { id: number; paymentStatus: PaymentStatus }) =>
      adminApi.updateOrderPayment(id, paymentStatus),
    onSuccess: () => {
      toast.success('Payment updated');
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
    },
    onError: (err) => toast.error('Payment update failed', getApiErrorMessage(err)),
  });

  const columns: Column<Order>[] = [
    // Order # links to the (first) purchased product's detail page.
    { key: 'id', header: 'Order #', sortValue: (r) => r.id, width: '90px', render: (r) => {
      const slug = r.items[0]?.product?.slug;
      return slug ? (
        <Link to={`/products/${slug}`} aria-label={`Open product for order #${r.id}`} className="font-[family-name:var(--font-label)] text-[color:var(--color-brand-magenta)] hover:underline">#{r.id}</Link>
      ) : (
        <span className="font-[family-name:var(--font-label)] text-white">#{r.id}</span>
      );
    } },
    { key: 'date', header: 'Date', render: (r) => formatDate(r.createdAt), sortValue: (r) => new Date(r.createdAt).getTime() },
    // Each purchased product, linked to its detail page — so the client sees
    // exactly what was bought and can click straight through.
    { key: 'items', header: 'Products', sortValue: (r) => r.items.length, render: (r) => (
      <div className="flex max-w-[260px] flex-col gap-0.5">
        {r.items.map((it, i) => {
          const text = `${it.productName}${it.quantity > 1 ? ` ×${it.quantity}` : ''}`;
          return it.product?.slug ? (
            <Link key={i} to={`/products/${it.product.slug}`} title={it.productName} className="truncate text-[13px] text-[color:var(--color-text-secondary)] transition-colors hover:text-[color:var(--color-brand-magenta)] hover:underline">
              {text}
            </Link>
          ) : (
            <span key={i} title={it.productName} className="truncate text-[13px] text-[color:var(--color-text-secondary)]">{text}</span>
          );
        })}
      </div>
    ) },
    { key: 'total', header: 'Total', render: (r) => <span className="text-white">{formatINR(r.total)}</span>, sortValue: (r) => r.total, align: 'right' },
    { key: 'payment', header: 'Payment', render: (r) => <Badge variant={r.paymentStatus === 'PAID' ? 'success' : 'gold'} pill>{r.paymentStatus}</Badge>, sortValue: (r) => r.paymentStatus },
    { key: 'paymentAction', header: 'Mark Paid', disableSort: true, render: (r) => {
      const isPaid = r.paymentStatus === 'PAID';
      return (
        <button
          type="button"
          onClick={() => updatePaymentMut.mutate({ id: r.id, paymentStatus: isPaid ? 'PENDING' : 'PAID' })}
          disabled={updatePaymentMut.isPending}
          aria-label={isPaid ? `Mark order #${r.id} unpaid` : `Mark order #${r.id} paid`}
          className={cn(
            'whitespace-nowrap rounded-md border px-2.5 py-1.5 text-[12px] font-medium uppercase tracking-wide transition-colors disabled:opacity-50',
            isPaid
              ? 'border-white/10 text-[color:var(--color-text-secondary)] hover:border-[color:var(--color-gold)]/40 hover:text-[color:var(--color-gold-light)]'
              : 'border-[color:var(--color-success)]/40 text-[color:var(--color-success)] hover:bg-[color:var(--color-success)]/10'
          )}
        >
          {isPaid ? 'Mark Unpaid' : 'Mark Paid'}
        </button>
      );
    }},
    { key: 'status', header: 'Status', render: (r) => <Badge variant={VARIANT_MAP[r.status] ?? 'default'} pill>{r.status}</Badge>, sortValue: (r) => r.status },
    { key: 'actions', header: 'Update', disableSort: true, render: (r) => (
      <select value={r.status} onChange={(e) => updateMut.mutate({ id: r.id, input: { status: e.target.value as OrderStatus } })}
        className="rounded-md border border-white/10 bg-[color:var(--color-bg-mid)] px-2 py-1.5 text-[13px] text-white outline-none" aria-label={`Update order #${r.id}`}>
        {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    )},
  ];

  if (isLoading) return <div className="flex justify-center py-32"><Spinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-editorial)] text-2xl font-semibold text-white">Orders</h1>
          <p className="mt-1 text-[14px] text-[color:var(--color-text-secondary)]">{data?.pagination.total ?? 0} total</p>
        </div>
        <div className="w-48"><Select options={ORDER_STATUSES} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} /></div>
      </div>
      <DataTable columns={columns} data={data?.items ?? []} rowKey={(r) => r.id} emptyMessage="No orders found" />
    </div>
  );
}
