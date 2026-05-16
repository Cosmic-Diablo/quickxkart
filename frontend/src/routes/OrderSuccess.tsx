import { useEffect, useMemo, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ordersApi } from '@/api/orders.api';
import { queryKeys } from '@/hooks/queryKeys';
import { env } from '@/env';
import { prefersReducedMotion } from '@/lib/lenis';
import { HeroSplitText } from '@/components/animations/SplitText';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { GlassCard } from '@/components/ui/GlassCard';
import { formatINR, formatDate } from '@/lib/formatters';

const PARTICLE_COUNT = 500;
const COLORS = ['#D4006A', '#C8963E', '#0B1D6E', '#FF2D87', '#E8B84B'];

function ConfettiBurst({ onDone }: { onDone: () => void }) {
  const meshRef = useRef<THREE.Points>(null);
  const startedAt = useRef(performance.now());

  const { positions, velocities, colors } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const vel = new Float32Array(PARTICLE_COUNT * 3);
    const col = new Float32Array(PARTICLE_COUNT * 3);
    const colorObjs = COLORS.map((c) => new THREE.Color(c));
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      pos[i * 3] = 0;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = 0;
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 4;
      vel[i * 3] = Math.cos(angle) * speed;
      vel[i * 3 + 1] = 3 + Math.random() * 4;
      vel[i * 3 + 2] = Math.sin(angle) * speed * 0.5;
      const c = colorObjs[Math.floor(Math.random() * colorObjs.length)]!;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, velocities: vel, colors: col };
  }, []);

  useFrame((_state, delta) => {
    const points = meshRef.current;
    if (!points) return;
    const pos = points.geometry.attributes.position;
    if (!pos || !(pos instanceof THREE.BufferAttribute)) return;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const ix = i * 3;
      arr[ix]! += velocities[ix]! * delta;
      arr[ix + 1]! += velocities[ix + 1]! * delta;
      arr[ix + 2]! += velocities[ix + 2]! * delta;
      // gravity
      velocities[ix + 1] = (velocities[ix + 1] ?? 0) - 9.8 * delta;
    }
    pos.needsUpdate = true;
    const elapsed = (performance.now() - startedAt.current) / 1000;
    const opacity = Math.max(0, 1 - elapsed / 3);
    if (points.material instanceof THREE.PointsMaterial) {
      points.material.opacity = opacity;
    }
    if (elapsed > 4) onDone();
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.18}
        vertexColors
        transparent
        opacity={1}
        depthWrite={false}
      />
    </points>
  );
}

function ConfettiCanvas() {
  const reduce = prefersReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);

  if (reduce || !env.VITE_ENABLE_3D) return null;

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-30"
      aria-hidden
    >
      <Canvas
        camera={{ position: [0, 0, 10], fov: 60 }}
        gl={{ alpha: true, antialias: true }}
        dpr={[1, 2]}
      >
        <ConfettiBurst
          onDone={() => {
            if (containerRef.current) {
              containerRef.current.style.display = 'none';
            }
          }}
        />
      </Canvas>
    </div>
  );
}

export default function OrderSuccess() {
  const { id } = useParams<{ id: string }>();
  const orderId = id ? Number(id) : NaN;

  const { data: order, isLoading } = useQuery({
    queryKey: queryKeys.orders.detail(orderId),
    queryFn: () => ordersApi.getById(orderId),
    enabled: Number.isFinite(orderId),
  });

  useEffect(() => {
    // Scroll to top on mount
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="relative min-h-[80vh] bg-[color:var(--color-bg-deep)]">
      <ConfettiCanvas />

      <div className="container-q section-q relative z-10 flex flex-col items-center text-center">
        <span aria-hidden className="mb-6 inline-flex h-20 w-20 items-center justify-center rounded-full bg-[color:var(--color-success)]/20 text-[color:var(--color-success)]">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>

        <h1 className="font-[family-name:var(--font-display)] text-5xl uppercase tracking-tight text-white md:text-7xl">
          <HeroSplitText>Your Order Is Confirmed</HeroSplitText>
        </h1>

        {isLoading ? (
          <div className="mt-10">
            <Spinner />
          </div>
        ) : order ? (
          <GlassCard className="mt-10 w-full max-w-xl p-8 text-left">
            <div className="flex items-center justify-between">
              <p className="text-label-mono text-[color:var(--color-text-muted)]">Order ID</p>
              <p className="font-[family-name:var(--font-label)] text-white">
                #{order.id}
              </p>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-label-mono text-[color:var(--color-text-muted)]">Placed</p>
              <p className="text-white">{formatDate(order.createdAt)}</p>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-label-mono text-[color:var(--color-text-muted)]">Total</p>
              <p className="font-[family-name:var(--font-display)] text-2xl text-white">
                {formatINR(order.total)}
              </p>
            </div>
            <div className="mt-4 border-t border-white/10 pt-4">
              <p className="text-label-mono mb-2 text-[color:var(--color-text-muted)]">Items</p>
              <ul className="flex flex-col gap-2">
                {order.items.map((it) => (
                  <li
                    key={it.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-white">
                      {it.productName}
                      <span className="ml-1 text-[color:var(--color-text-muted)]">
                        × {it.quantity}
                      </span>
                    </span>
                    <span className="text-[color:var(--color-text-secondary)]">
                      {formatINR(it.total)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-6 text-xs text-[color:var(--color-text-muted)]">
              We've sent a confirmation to your email. Estimated delivery in 5-7
              business days.
            </p>
          </GlassCard>
        ) : (
          <p className="mt-6 text-[color:var(--color-text-muted)]">
            Order details could not be loaded.
          </p>
        )}

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          {order && (
            <Link to={`/orders/${order.id}`}>
              <Button variant="primary" size="lg">
                Track Order
              </Button>
            </Link>
          )}
          <Link to="/products">
            <Button variant="secondary" size="lg">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
