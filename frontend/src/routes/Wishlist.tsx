import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { wishlistApi } from '@/api/wishlist.api';
import { useUIStore } from '@/store/uiStore';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { cloudinaryUrl } from '@/lib/cloudinary';
import { formatINR } from '@/lib/formatters';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';

function WishlistItemCard({ item, onRemove }: { item: import('@/api/wishlist.api').WishlistItem; onRemove: (id: number) => void }) {
  const product = item.product;
  const openQuickView = useUIStore((s) => s.openQuickView);
  const img = cloudinaryUrl(product.images?.[0]?.url ?? '', { width: 400, height: 500, crop: 'fill' });
  const price = product.discountedPrice ?? product.basePrice;
  const hasDiscount = !!product.discountedPrice && product.discountedPrice < product.basePrice;

  return (
    <GlassCard className="group relative flex flex-col overflow-hidden">
      {/* Image */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-white/[0.03]">
        {img ? (
          <img
            src={img}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[color:var(--color-text-muted)] text-sm">
            No image
          </div>
        )}
        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-sm bg-[color:var(--color-brand-magenta)] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-widest text-white">
            Sale
          </span>
        )}
        <button
          type="button"
          onClick={() => onRemove(product.id)}
          aria-label="Remove from wishlist"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-[color:var(--color-error)]/80"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] uppercase tracking-widest text-[color:var(--color-text-muted)]">{product.brand}</p>
        <Link
          to={`/products/${product.slug}`}
          className="mt-1 text-[14px] font-medium text-white hover:text-[color:var(--color-gold-light)] transition-colors line-clamp-2"
        >
          {product.name}
        </Link>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-[15px] font-semibold text-white">{formatINR(price)}</span>
          {hasDiscount && (
            <span className="text-[13px] text-[color:var(--color-text-muted)] line-through">
              {formatINR(product.basePrice)}
            </span>
          )}
        </div>
        <div className="mt-4 flex gap-2">
          <Button
            size="sm"
            variant="secondary"
            className="flex-1"
            onClick={() => openQuickView(product.slug)}
          >
            Quick View
          </Button>
          <Link to={`/products/${product.slug}`} className="flex-1">
            <Button size="sm" className="w-full">Add to Cart</Button>
          </Link>
        </div>
      </div>
    </GlassCard>
  );
}

export default function Wishlist() {
  const queryClient = useQueryClient();
  const { data: items = [], isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => wishlistApi.list(),
    staleTime: 30_000,
  });

  const removeMutation = useMutation({
    mutationFn: (productId: number) => wishlistApi.remove(productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  });

  return (
    <div className="container-q section-q">
      <RevealOnScroll direction="up">
        <div className="mb-10">
          <p className="text-label-mono text-[color:var(--color-gold-light)]">Your Collection</p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl uppercase tracking-tight text-white md:text-5xl">
            Wishlist
          </h1>
          {!isLoading && items.length > 0 && (
            <p className="mt-2 text-[color:var(--color-text-secondary)]">
              {items.length} item{items.length !== 1 ? 's' : ''} saved
            </p>
          )}
        </div>
      </RevealOnScroll>

      {isLoading && (
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[4/5] rounded-lg" />
          ))}
        </div>
      )}

      {!isLoading && items.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-6 py-24 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03]">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="text-[color:var(--color-text-muted)]">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-medium text-white">Your wishlist is empty</h2>
            <p className="mt-2 text-[color:var(--color-text-secondary)]">
              Save items you love and come back to them anytime.
            </p>
          </div>
          <Link to="/products">
            <Button size="lg">Explore Products</Button>
          </Link>
        </div>
      )}

      {!isLoading && items.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <RevealOnScroll key={item.id} direction="up" delay={0.05}>
              <WishlistItemCard
                item={item}
                onRemove={(productId) => removeMutation.mutate(productId)}
              />
            </RevealOnScroll>
          ))}
        </div>
      )}
    </div>
  );
}
