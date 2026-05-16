import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { gsap } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/lenis';
import { useOrder, useCancelOrder } from '@/hooks/useOrders';
import { Spinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { formatINR, formatDate } from '@/lib/formatters';
import { cn } from '@/lib/cn';
import type { OrderStatus } from '@/types/order';

const TIMELINE: ReadonlyArray<OrderStatus> = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
];

function OrderTimeline({ status }: { status: OrderStatus }) {
  const ref = useRef<HTMLDivElement | null>(null);

  const activeIdx =
    status === 'CANCELLED' || status === 'REFUNDED'
      ? -1
      : TIMELINE.indexOf(status);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.from('.timeline-line', {
        scaleX: 0,
        duration: 0.8,
        ease: 'power2.out',
        transformOrigin: 'left',
      });
      gsap.from('.timeline-dot', {
        scale: 0,
        duration: 0.4,
        stagger: 0.12,
        ease: 'back.out(1.6)',
      });
    }, el);
    return () => ctx.revert();
  }, []);

  if (activeIdx === -1) {
    return (
      <div className="rounded-md border border-[color:var(--color-error)]/30 bg-[color:var(--color-error)]/10 p-4">
        <p className="text-[color:var(--color-error)]">
          This order was {status.toLowerCase()}.
        </p>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative px-2">
      <div className="absolute left-2 right-2 top-3 h-px bg-white/10" />
      <div
        className="timeline-line absolute left-2 top-3 h-px bg-[color:var(--color-brand-magenta)]"
        style={{ width: `${(activeIdx / (TIMELINE.length - 1)) * 100}%` }}
      />
      <div className="relative flex justify-between">
        {TIMELINE.map((step, i) => {
          const done = i <= activeIdx;
          return (
            <div key={step} className="flex flex-col items-center gap-2">
              <span
                className={cn(
                  'timeline-dot inline-flex h-6 w-6 items-center justify-center rounded-full border-2',
                  done
                    ? 'border-[color:var(--color-brand-magenta)] bg-[color:var(--color-brand-magenta)] text-white'
                    : 'border-white/15 bg-[color:var(--color-bg-mid)] text-[color:var(--color-text-muted)]'
                )}
              >
                {done ? '✓' : ''}
              </span>
              <span
                className={cn(
                  'text-label-mono',
                  done ? 'text-white' : 'text-[color:var(--color-text-muted)]'
                )}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const orderId = id ? Number(id) : undefined;
  const { data: order, isLoading } = useOrder(orderId);
  const cancel = useCancelOrder();

  if (isLoading || !order) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const canCancel = order.status === 'PENDING' || order.status === 'CONFIRMED';

  return (
    <div className="container-q section-q">
      <header className="mb-10 flex flex-col gap-3">
        <Link
          to="/orders"
          className="text-sm text-[color:var(--color-text-muted)] hover:text-white"
        >
          ← Back to orders
        </Link>
        <p className="text-label-mono text-[color:var(--color-gold)]">Order</p>
        <h1 className="font-[family-name:var(--font-editorial)] text-3xl text-white md:text-5xl">
          #{order.id}
        </h1>
        <p className="text-sm text-[color:var(--color-text-secondary)]">
          Placed on {formatDate(order.createdAt)}
        </p>
      </header>

      {/* Timeline */}
      <section className="mb-12">
        <OrderTimeline status={order.status} />
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-8">
          {/* Items */}
          <GlassCard className="p-6">
            <h2 className="font-[family-name:var(--font-editorial)] text-xl text-white">
              Items
            </h2>
            <ul className="mt-4 flex flex-col gap-3">
              {order.items.map((it) => (
                <li
                  key={it.id}
                  className="flex items-center justify-between border-b border-white/[0.06] pb-3 last:border-0"
                >
                  <div>
                    <p className="text-white">{it.productName}</p>
                    <p className="text-xs text-[color:var(--color-text-muted)]">
                      size: {it.size} · color: {it.color} · qty {it.quantity}
                    </p>
                  </div>
                  <p className="font-[family-name:var(--font-display)] text-white">
                    {formatINR(it.total)}
                  </p>
                </li>
              ))}
            </ul>
          </GlassCard>

          {/* Address */}
          {order.address && (
            <GlassCard className="p-6">
              <h2 className="font-[family-name:var(--font-editorial)] text-xl text-white">
                Shipping Address
              </h2>
              <p className="mt-4 text-white">{order.address.fullName}</p>
              <p className="mt-1 text-sm text-[color:var(--color-text-secondary)]">
                {order.address.line1}
                {order.address.line2 ? `, ${order.address.line2}` : ''}
                <br />
                {order.address.city}, {order.address.state} {order.address.pincode}
                <br />
                {order.address.phone}
              </p>
            </GlassCard>
          )}

          {canCancel && (
            <Button
              variant="danger"
              onClick={() => cancel.mutate({ id: order.id })}
              isLoading={cancel.isPending}
            >
              Cancel Order
            </Button>
          )}
        </div>

        <aside className="self-start">
          <GlassCard className="p-6">
            <h2 className="font-[family-name:var(--font-editorial)] text-xl text-white">
              Summary
            </h2>
            <dl className="mt-4 flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-[color:var(--color-text-secondary)]">Subtotal</dt>
                <dd className="text-white">{formatINR(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[color:var(--color-text-secondary)]">GST</dt>
                <dd className="text-white">{formatINR(order.gstAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[color:var(--color-text-secondary)]">Shipping</dt>
                <dd className="text-white">{formatINR(order.shippingAmount)}</dd>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-[color:var(--color-success)]">Discount</dt>
                  <dd className="text-[color:var(--color-success)]">
                    -{formatINR(order.discountAmount)}
                  </dd>
                </div>
              )}
              <div className="my-1 border-t border-white/10" />
              <div className="flex justify-between">
                <dt className="text-label-mono text-[color:var(--color-text-muted)]">
                  Total
                </dt>
                <dd className="font-[family-name:var(--font-display)] text-2xl text-white">
                  {formatINR(order.total)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 border-t border-white/10 pt-4">
              <p className="text-label-mono text-[color:var(--color-text-muted)]">
                Payment
              </p>
              <Badge variant={order.paymentStatus === 'PAID' ? 'success' : 'gold'} className="mt-2">
                {order.paymentStatus}
              </Badge>
            </div>
          </GlassCard>
        </aside>
      </div>
    </div>
  );
}
