import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/lenis';
import { ProductCardSkeleton } from '@/components/ui/Skeleton';
import { ProductCard } from './ProductCard';
import type { Product } from '@/types/product';
import { cn } from '@/lib/cn';

interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
  skeletonCount?: number;
  onQuickView?: (slug: string) => void;
  emptyMessage?: string;
  className?: string;
}

export function ProductGridSkeletonInline({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ProductGrid({
  products,
  isLoading = false,
  skeletonCount = 8,
  onQuickView,
  emptyMessage = 'No products found.',
  className,
}: ProductGridProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isLoading) return;
    if (prefersReducedMotion()) return;
    const root = ref.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.batch('.product-card', {
        interval: 0.08,
        start: 'top 88%',
        onEnter: (batch) => {
          gsap.from(batch, {
            y: 60,
            opacity: 0,
            duration: 0.6,
            ease: 'power2.out',
            stagger: 0.06,
            overwrite: 'auto',
          });
        },
      });
    }, root);

    return () => ctx.revert();
  }, [isLoading, products.length]);

  if (isLoading) {
    return <ProductGridSkeletonInline count={skeletonCount} />;
  }

  if (products.length === 0) {
    return (
      <div
        className="flex min-h-[320px] items-center justify-center rounded-lg border border-dashed border-white/10 p-10 text-center"
        role="status"
      >
        <p className="text-[color:var(--color-text-muted)]">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={cn(
        'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
        className
      )}
    >
      <AnimatePresence mode="popLayout">
        {products.map((product, i) => (
          <motion.div
            key={product.id}
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <ProductCard product={product} index={i} onQuickView={onQuickView} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export { ProductGridSkeletonInline as ProductGridSkeleton };
