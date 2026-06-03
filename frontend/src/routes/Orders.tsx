import { useState } from 'react';
import { useOrders } from '@/hooks/useOrders';
import { Spinner } from '@/components/ui/Spinner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';
import { formatINR, formatDate } from '@/lib/formatters';
import type { Order, OrderStatus } from '@/types/order';

const statusVariant: Record<OrderStatus, 'default' | 'magenta' | 'gold' | 'success' | 'warning' | 'error'> = {
  PENDING: 'gold',
  CONFIRMED: 'magenta',
  PROCESSING: 'magenta',
  SHIPPED: 'magenta',
  DELIVERED: 'success',
  CANCELLED: 'error',
  REFUNDED: 'warning',
};

/** First two word-initials of a product name, for the branded placeholder tile. */
function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

/** Branded gradient + initials tile — mirrors ProductCard's image fallback. */
function ItemTile({ name }: { name: string }) {
  return (
    <div
      aria-hidden
      className="grid h-16 w-14 shrink-0 place-items-center overflow-hidden rounded-md border border-white/[0.06] bg-gradient-to-br from-[color:var(--color-brand-navy)]/60 via-[color:var(--color-bg-surface)] to-[color:var(--color-bg-deep)]"
    >
      <span className="font-[family-name:var(--font-display)] text-lg text-white/25">
        {initialsOf(name)}
      </span>
    </div>
  );
}

function OrderCard({ order }: { order: Order }) {
  const items = order.items ?? [];
  const shown = items.slice(0, 3);
  const remaining = items.length - shown.length;
  const firstName = items[0]?.productName ?? 'Your order';

  return (
    <GlassCard interactive={false} className="overflow-hidden p-0">
      {/* Header strip — Amazon/Flipkart-style meta bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] bg-white/[0.02] px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-1.5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-text-muted)]">
              Order Placed
            </p>
            <p className="text-[13px] text-[color:var(--color-text-secondary)]">
              {formatDate(order.createdAt)}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-text-muted)]">
              Order #
            </p>
            <p className="font-[family-name:var(--font-label)] text-[13px] text-white">
              {order.id}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-text-muted)]">
              Total
            </p>
            <p className="text-[13px] font-medium text-white">{formatINR(order.total)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={statusVariant[order.status]}>{order.status}</Badge>
          <Badge variant={order.paymentStatus === 'PAID' ? 'success' : 'gold'}>
            {order.paymentStatus === 'PAID' ? 'PAID' : 'PAYMENT DUE'}
          </Badge>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col gap-5 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {shown.map((item, i) => (
              <ItemTile key={i} name={item.productName} />
            ))}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-medium text-white">{firstName}</p>
            <p className="mt-0.5 text-[13px] text-[color:var(--color-text-secondary)]">
              {items.length} item{items.length === 1 ? '' : 's'}
              {remaining > 0 && ` · +${remaining} more`}
            </p>
            {order.status === 'SHIPPED' && order.trackingNumber && (
              <p className="mt-1 text-[12px] text-[color:var(--color-gold-light)]">
                Tracking: {order.trackingNumber}
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-3">
          <Button to={`/orders/${order.id}`} size="sm">
            {['SHIPPED', 'PROCESSING', 'CONFIRMED'].includes(order.status)
              ? 'Track order'
              : 'View details'}
          </Button>
        </div>
      </div>
    </GlassCard>
  );
}

export default function Orders() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useOrders(page);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const orders = data?.items ?? [];
  const totalPages = data?.pagination.totalPages ?? 1;

  return (
    <div className="container-q section-q">
      <header className="mb-10">
        <p className="text-label-mono text-[color:var(--color-gold)]">Orders</p>
        <h1 className="font-[family-name:var(--font-editorial)] mt-2 text-3xl text-white md:text-5xl">
          Your Orders
        </h1>
      </header>

      {orders.length === 0 ? (
        <div className="rounded-lg border border-dashed border-white/10 p-12 text-center">
          <p className="text-[color:var(--color-text-muted)]">
            You haven't placed any orders yet.
          </p>
          <Button to="/products" className="mt-6">Start Shopping</Button>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-5">
            {orders.map((order) => (
              <RevealOnScroll key={order.id} direction="up" delay={0.04}>
                <OrderCard order={order} />
              </RevealOnScroll>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex justify-center gap-2">
              {Array.from({ length: totalPages }).map((_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    aria-current={p === page}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-md text-sm transition-colors ${
                      p === page
                        ? 'bg-[color:var(--color-brand-magenta)] text-white'
                        : 'border border-white/10 text-[color:var(--color-text-secondary)] hover:bg-white/5'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
