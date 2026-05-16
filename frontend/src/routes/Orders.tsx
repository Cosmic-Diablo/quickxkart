import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useOrders } from '@/hooks/useOrders';
import { Spinner } from '@/components/ui/Spinner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatINR, formatDate } from '@/lib/formatters';
import type { OrderStatus } from '@/types/order';

const statusVariant: Record<OrderStatus, 'default' | 'magenta' | 'gold' | 'success' | 'warning' | 'error'> = {
  PENDING: 'gold',
  CONFIRMED: 'magenta',
  PROCESSING: 'magenta',
  SHIPPED: 'magenta',
  DELIVERED: 'success',
  CANCELLED: 'error',
  REFUNDED: 'warning',
};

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
          My Orders
        </h1>
      </header>

      {orders.length === 0 ? (
        <div className="rounded-lg border border-dashed border-white/10 p-12 text-center">
          <p className="text-[color:var(--color-text-muted)]">
            You haven't placed any orders yet.
          </p>
          <Link to="/products" className="mt-6 inline-block">
            <Button>Start Shopping</Button>
          </Link>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-white/[0.06]">
            <table className="w-full text-left">
              <thead className="bg-white/[0.02] text-[11px] font-[family-name:var(--font-label)] uppercase tracking-[0.12em] text-[color:var(--color-text-muted)]">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-t border-white/[0.06] text-sm"
                  >
                    <td className="px-4 py-4 text-[color:var(--color-text-secondary)]">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-4 py-4 font-[family-name:var(--font-label)] text-white">
                      #{order.id}
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant={statusVariant[order.status]}>
                        {order.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-right font-medium text-white">
                      {formatINR(order.total)}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Link
                        to={`/orders/${order.id}`}
                        className="text-[color:var(--color-brand-magenta-light)] hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="mt-6 flex justify-center gap-2">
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
