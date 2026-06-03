import { useFeaturedProducts } from '@/hooks/useProducts';
import { productImageSrcSet } from '@/lib/cloudinary';
import { prefersReducedMotion } from '@/lib/lenis';

/**
 * Animated wall of real featured-product photos — replaces the second heavy
 * <HeroCanvas/> (Three.js) in the Manifesto block. Two columns drift in
 * opposite directions via a GPU-friendly CSS transform marquee, masked with the
 * brand magenta/gold tint and a rounded frame to match the Velvet Cosmos theme.
 * Plain lazy <img>s (no WebGL) → better looks AND a net perf win.
 *
 * Reduced-motion → a static collage (no drift). Empty featured set → a themed
 * gradient placeholder.
 */

interface WallImg {
  id: number;
  src: string;
}

function MarqueeColumn({
  imgs,
  reverse,
  animate,
}: {
  imgs: WallImg[];
  reverse?: boolean;
  animate: boolean;
}) {
  // Duplicate the list so the translateY(-50%) loop is seamless.
  const list = animate ? [...imgs, ...imgs] : imgs;
  return (
    <div className="relative h-full overflow-hidden">
      <div
        className="flex flex-col gap-3"
        style={
          animate
            ? {
                animation: `${reverse ? 'pxk-wall-down' : 'pxk-wall-up'} 28s linear infinite`,
                willChange: 'transform',
              }
            : undefined
        }
      >
        {list.map((img, i) => (
          <div key={i} className="overflow-hidden rounded-xl border border-white/[0.06]">
            <img
              src={img.src}
              alt=""
              loading="lazy"
              className="aspect-[3/4] w-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProductImageWall() {
  const { data: featured } = useFeaturedProducts(8);
  const reduced = prefersReducedMotion();

  const images: WallImg[] = (featured ?? [])
    .filter((p) => p.images && p.images.length > 0)
    .map((p) => ({ id: p.id, src: productImageSrcSet(p.images, 500).src }))
    .slice(0, 6);

  if (images.length === 0) {
    return (
      <div
        aria-hidden
        className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[color:var(--color-brand-magenta)]/30 via-[color:var(--color-brand-navy)]/60 to-[color:var(--color-bg-deep)]"
      />
    );
  }

  const colA = images.filter((_, i) => i % 2 === 0);
  const colB = images.filter((_, i) => i % 2 === 1);

  return (
    <div
      aria-label="Featured products"
      className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10"
    >
      <style>{`
        @keyframes pxk-wall-up { from { transform: translateY(0); } to { transform: translateY(-50%); } }
        @keyframes pxk-wall-down { from { transform: translateY(-50%); } to { transform: translateY(0); } }
      `}</style>

      <div className="grid h-full grid-cols-2 gap-3 p-3">
        <MarqueeColumn imgs={colA} animate={!reduced} />
        <MarqueeColumn imgs={colB} reverse animate={!reduced} />
      </div>

      {/* Brand magenta/gold tint to match the theme. */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'linear-gradient(135deg, rgba(212,0,106,0.22), rgba(200,150,62,0.12))',
          mixBlendMode: 'overlay',
        }}
      />
      {/* Top + bottom fade so the marquee melts into the frame. */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[color:var(--color-bg-deep)]/70 via-transparent to-[color:var(--color-bg-deep)]/70" />
    </div>
  );
}
