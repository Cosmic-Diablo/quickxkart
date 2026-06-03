import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/api/admin.api';
import type { UpdateOrderStatusInput } from '@/api/admin.api';
import { queryKeys } from '@/hooks/queryKeys';
import { formatINR, formatDate } from '@/lib/formatters';
import { DataTable, AddressForm, type Column } from '@/components/admin';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { toast } from '@/store/uiStore';
import { getApiErrorMessage } from '@/api/client';
import { cn } from '@/lib/cn';
import type { Order, OrderStatus, PaymentStatus } from '@/types/order';
import type { AddressInput } from '@/types/user';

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
  const [addressOrder, setAddressOrder] = useState<Order | null>(null);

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
    // Shipping address — click to view the full address and correct delivery info.
    { key: 'shipping', header: 'Shipping', disableSort: true, render: (r) => (
      r.address ? (
        <button
          type="button"
          onClick={() => setAddressOrder(r)}
          title="View / edit shipping address"
          aria-label={`Edit shipping address for order #${r.id}`}
          className="flex max-w-[190px] flex-col items-start text-left transition-colors hover:text-[color:var(--color-brand-magenta)]"
        >
          <span className="truncate text-[13px] text-[color:var(--color-text-secondary)]">{r.address.fullName}</span>
          <span className="truncate text-[12px] text-[color:var(--color-text-muted)]">
            {r.address.city}, {r.address.state} · {r.address.pincode}
          </span>
        </button>
      ) : (
        <span className="text-[color:var(--color-text-muted)]">—</span>
      )
    ) },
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

      <OrderAddressDrawer order={addressOrder} onClose={() => setAddressOrder(null)} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Shipping address drawer — view + correct an order's delivery info
// ─────────────────────────────────────────────────────────────────────────────

function OrderAddressDrawer({ order, onClose }: { order: Order | null; onClose: () => void }) {
  return (
    <Drawer
      isOpen={!!order}
      onClose={onClose}
      ariaLabel="Shipping address"
      size="w-[min(560px,100vw)]"
    >
      {order && <OrderAddressBody key={order.id} order={order} onClose={onClose} />}
    </Drawer>
  );
}

function OrderAddressBody({ order, onClose }: { order: Order; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const addr = order.address;

  const mut = useMutation({
    mutationFn: (payload: Partial<AddressInput>) =>
      adminApi.updateOrderAddress(order.id, payload),
    onSuccess: () => {
      toast.success('Shipping address updated');
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      onClose();
    },
    onError: (err) => toast.error('Update failed', getApiErrorMessage(err)),
  });

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-start justify-between gap-4 border-b border-white/10 p-6">
        <div>
          <h2 className="font-[family-name:var(--font-editorial)] text-xl font-semibold text-white">
            Shipping Address
          </h2>
          <p className="mt-1 text-[13px] text-[color:var(--color-text-secondary)]">
            Order #{order.id}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-m-2 rounded-md p-2 text-[color:var(--color-text-secondary)] transition-colors hover:bg-white/10 hover:text-white"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        {!addr ? (
          <p className="py-12 text-center text-[14px] text-[color:var(--color-text-muted)]">
            No shipping address on this order.
          </p>
        ) : editing ? (
          <div className="space-y-4">
            <h3 className="text-[13px] font-[family-name:var(--font-label)] uppercase tracking-[0.12em] text-[color:var(--color-text-muted)]">
              Edit Shipping Address
            </h3>
            <AddressForm
              initial={addr}
              submitLabel="Save Address"
              isPending={mut.isPending}
              onCancel={() => setEditing(false)}
              onSubmit={(values) => mut.mutate(values)}
            />
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-white">{addr.fullName}</span>
                {addr.label && (
                  <Badge variant="default" pill>
                    {addr.label}
                  </Badge>
                )}
                <Badge variant="navy" pill>
                  {addr.type}
                </Badge>
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-[color:var(--color-text-secondary)]">
                {addr.line1}
                {addr.line2 ? `, ${addr.line2}` : ''}
                <br />
                {addr.city}, {addr.state} {addr.pincode}
                <br />
                <span className="text-[color:var(--color-text-muted)]">{addr.phone}</span>
              </p>
            </div>
            <Button size="md" noMagnetic block onClick={() => setEditing(true)}>
              Edit Shipping Address
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
