import { useEffect, useLayoutEffect, useRef, lazy, Suspense } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/lenis';
import { useCategories, useFeaturedProducts, useNewArrivals } from '@/hooks/useProducts';
import { productsApi } from '@/api/products.api';
import { Seo } from '@/components/seo';

// Lazy-load WebGL surfaces — Three.js vendor chunk is ~1.1MB. Keep it out of
// the critical first-paint path; the hero gracefully shows a static gradient
// while the canvas chunk streams in.
const HeroCanvas = lazy(() =>
  import('@/components/three/HeroCanvas').then((m) => ({ default: m.HeroCanvas }))
);

function HeroFallbackGradient() {
  return (
    <div
      aria-hidden
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'radial-gradient(ellipse at 60% 50%, rgba(212,0,106,0.45) 0%, rgba(11,29,110,0.85) 50%, #05061a 100%)',
      }}
    />
  );
}
import { HeroSplitText } from '@/components/animations/SplitText';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';
import { MarqueeStrip } from '@/components/animations/MarqueeStrip';
import { CountUp } from '@/components/animations/CountUp';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { Input } from '@/components/ui/Input';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductCardSkeleton } from '@/components/ui/Skeleton';
import { CategoryCardMedia } from '@/components/home/CategoryCardMedia';
import { ProductImageWall } from '@/components/home/ProductImageWall';
import { cloudinaryUrl } from '@/lib/cloudinary';
import { useUIStore, toast } from '@/store/uiStore';
import { z } from 'zod';
import { useState, type FormEvent } from 'react';

const emailSchema = z.string().email('Please enter a valid email');

const TRUST_BADGES = [
  { label: 'COD Available', icon: 'M12 2L2 7v10l10 5 10-5V7l-10-5zM12 12l10-5M12 12l-10-5M12 12v10' },
  { label: 'Free Returns', icon: 'M3 7l3-3 3 3M6 4v9a4 4 0 0 0 4 4h11M21 17l-3 3-3-3M18 20v-9a4 4 0 0 0-4-4H3' },
  { label: 'Secure Payments', icon: 'M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-4z' },
  { label: '24h Support', icon: 'M3 12a9 9 0 0 1 18 0M3 12a9 9 0 0 0 18 0M3 12h18' },
];

function HeroSection() {
  return (
    <section
      className="relative -mt-[72px] flex min-h-[85svh] items-center justify-center overflow-hidden"
      aria-label="Hero"
    >
      <Suspense fallback={<HeroFallbackGradient />}>
        <HeroCanvas />
      </Suspense>
      <div className="container-q relative z-10 flex flex-col items-center text-center">
        <p className="text-label-mono mb-6 text-[color:var(--color-gold-light)]">
          Festive Drop · 2026
        </p>
        <h1 className="text-hero-display max-w-[16ch] text-balance text-white">
          <HeroSplitText>Wear the Statement</HeroSplitText>
        </h1>
        <RevealOnScroll direction="up" delay={0.4} duration={0.8}>
          <p className="mx-auto mt-8 max-w-[640px] text-[18px] leading-relaxed text-[color:var(--color-text-secondary)]">
            10,000+ styles. Indian craft. Global edge. Delivered to your door
            with COD, easy returns, and same-day dispatch on featured items.
          </p>
        </RevealOnScroll>
        <RevealOnScroll direction="up" delay={0.6} duration={0.8}>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Button to="/products" size="lg">Shop the Edit</Button>
            <Button to="/category/jewelry" size="lg" variant="secondary">
              Shop Jewelry
            </Button>
          </div>
        </RevealOnScroll>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-8 z-10 flex justify-center">
        <span className="text-label-mono animate-bounce text-[color:var(--color-text-muted)]">
          Scroll ↓
        </span>
      </div>
    </section>
  );
}

const CATEGORY_ASSETS: Record<string, string[]> = {
  women: [
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=800&auto=format&fit=crop&q=80',
  ],
  men: [
    'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1618220179428-22790b461013?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?w=800&auto=format&fit=crop&q=80',
  ],
  kids: [
    'https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=80',
  ],
};

interface CategorySlideshowProps {
  slug: string;
  name: string;
  defaultImageUrl?: string | null;
}

function CategorySlideshow({ slug, name, defaultImageUrl }: CategorySlideshowProps) {
  const customImages = CATEGORY_ASSETS[slug] || [];
  const images = customImages.length > 0 ? customImages : (defaultImageUrl ? [defaultImageUrl] : []);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [images]);

  if (images.length === 0) {
    return (
      <div className="absolute inset-0 bg-gradient-to-br from-[color:var(--color-bg-deep)] to-[color:var(--color-bg-mid)] opacity-45" />
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden select-none pointer-events-none">
      {images.map((img, i) => {
        const isActive = i === index;
        return (
          <img
            key={img}
            src={img}
            alt={`${name} collection model view ${i + 1}`}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-[3000ms] ease-[cubic-bezier(0.25,1,0.5,1)]
              ${isActive ? 'opacity-40 scale-105 rotate-0' : 'opacity-0 scale-100 rotate-1'}
              group-hover:scale-110 group-hover:opacity-60
            `}
          />
        );
      })}
      {/* Dynamic luxury neon gold & magenta glow backdrops */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        style={{
          background: 'radial-gradient(circle at 50% 80%, rgba(212,0,106,0.18) 0%, transparent 70%)',
        }}
      />
      {/* Light sweep glint on hover */}
      <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/5 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
      {/* Elegant starfield background particles */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:32px_32px] opacity-30" />
    </div>
  );
}

function FeaturedCollections() {
  const { data: categories } = useCategories();
  const top = (categories ?? []).slice(0, 3);

  return (
    <section className="container-q section-q" aria-label="Featured Collections">
      <RevealOnScroll>
        <p className="text-label-mono text-[color:var(--color-gold)]">02 · Curated</p>
        <h2 className="font-[family-name:var(--font-editorial)] mt-2 text-3xl text-white md:text-5xl">
          Featured Collections
        </h2>
      </RevealOnScroll>

      <div className="mt-12 grid gap-6 md:grid-cols-[1fr_2fr_1fr]">
        {top.map((cat, i) => {
          const imgUrl = cloudinaryUrl(cat.imageUrl, { width: 800, crop: 'fill' });
          return (
            <Link to={`/category/${cat.slug}`} key={cat.id} className="group">
              <GlassCard
                className={`relative h-full overflow-hidden ${i === 1 ? 'min-h-[480px]' : 'min-h-[360px]'}`}
              >
                <CategorySlideshow slug={cat.slug} name={cat.name} defaultImageUrl={imgUrl} />
                <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[color:var(--color-bg-deep)]/95 to-transparent p-6">
                  <p className="text-label-mono text-[color:var(--color-gold-light)]">
                    Collection {String(i + 1).padStart(2, '0')}
                  </p>
                  <h3 className="mt-1 font-[family-name:var(--font-editorial)] text-2xl text-white transition-colors duration-300 group-hover:text-[color:var(--color-gold-light)]">
                    {cat.name}
                  </h3>
                </div>
              </GlassCard>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function CategoryShowcase() {
  const { data: categories, isLoading } = useCategories();
  const navigate = useNavigate();
  const featured = (categories ?? []).slice(0, 5).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
  }));

  // Always render the section wrapper — never mid-page `null`. Returning
  // `null` until data arrives causes React 19's commit phase to fight with a
  // sibling section that GSAP ScrollTrigger pin-spacer has reparented, which
  // surfaces as `NotFoundError: insertBefore` crashes on Home.
  if (!isLoading && featured.length === 0) {
    return <section className="container-q section-q" aria-hidden />;
  }

  return (
    <section className="container-q section-q" aria-label="Shop by Category">
      <RevealOnScroll>
        <p className="text-label-mono text-[color:var(--color-gold)]">03 · Universe</p>
        <h2 className="font-[family-name:var(--font-editorial)] mt-2 text-3xl text-white md:text-5xl">
          Step Into Each World
        </h2>
      </RevealOnScroll>

      <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-5">
        {featured.map((cat, i) => (
          <RevealOnScroll key={cat.id} direction="up" delay={i * 0.08}>
            <button
              type="button"
              onClick={() => navigate(`/category/${cat.slug}`)}
              className="category-showcase-card group relative flex aspect-[3/4] w-full flex-col items-center justify-end overflow-hidden rounded-2xl p-5 text-center transition-all duration-500"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)',
                border: '1px solid rgba(255,255,255,0.08)',
                backdropFilter: 'blur(16px) saturate(140%)',
                WebkitBackdropFilter: 'blur(16px) saturate(140%)',
                boxShadow: 'var(--shadow-glass)',
              }}
            >
              {/* Gradient border overlay on hover */}
              <div
                className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background: 'linear-gradient(135deg, rgba(212,0,106,0.25), rgba(200,150,62,0.15))',
                  mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  maskComposite: 'exclude',
                  WebkitMaskComposite: 'xor',
                  padding: '1.5px',
                  borderRadius: 'inherit',
                }}
              />
              {/* Crossfading real-product slideshow (falls back to the card's
               *  gradient when the category has no images yet). */}
              <CategoryCardMedia categoryId={cat.id} />
              {/* Dark gradient overlay */}
              <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-t from-[#05061a]/90 via-[#05061a]/40 to-transparent" />
              {/* Glow effect on hover */}
              <div
                className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                style={{
                  background: 'radial-gradient(circle at 50% 70%, rgba(212,0,106,0.2) 0%, transparent 60%)',
                }}
              />
              {/* Number badge */}
              <span
                className="absolute left-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full text-[11px] font-semibold text-[color:var(--color-gold-light)] transition-[background,border-color] duration-500"
                style={{
                  background: 'rgba(200,150,62,0.1)',
                  border: '1px solid rgba(200,150,62,0.25)',
                }}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              {/* Category name */}
              <div className="relative z-10 w-full">
                <h3 className="font-[family-name:var(--font-editorial)] text-lg font-semibold text-white transition-transform duration-500 group-hover:-translate-y-1 md:text-xl">
                  {cat.name}
                </h3>
                <span className="text-label-mono mt-2 inline-flex items-center gap-1.5 text-[color:var(--color-gold-light)] opacity-0 transition-all duration-500 group-hover:opacity-100">
                  Explore
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </button>
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}


/** Pointer movement past this distance (in px) within a single press is
 *  treated as a drag — the resulting click event is suppressed so the user
 *  doesn't accidentally navigate to a product detail page mid-swipe. */
const DRAG_THRESHOLD_PX = 8;

function NewArrivalsPinned() {
  const { data: items, isLoading } = useNewArrivals(8);
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  // useLayoutEffect (NOT useEffect) is load-bearing here. `pin: true` makes
  // ScrollTrigger wrap this <section> in a `.pin-spacer` div and move the
  // section inside it — reparenting it outside React's knowledge. React still
  // tracks the section as a direct child of the page-content div, so on
  // navigation it calls `contentDiv.removeChild(section)` synchronously in the
  // commit/mutation phase. A useEffect cleanup is *passive* (deferred to after
  // that phase), so `ctx.revert()` would un-wrap the spacer too late and React
  // throws `NotFoundError: removeChild ... not a child of this node`. A
  // useLayoutEffect cleanup runs synchronously *before* the deletion, so the
  // spacer is gone and the section is back under contentDiv when React removes
  // it. (`pinType: 'transform'` does NOT avoid the spacer — pinSpacing still
  // creates it — so timing, not pinType, is the real fix.)
  useLayoutEffect(() => {
    if (prefersReducedMotion() || isLoading || !items || items.length === 0) return;

    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const ctx = gsap.context(() => {
      // Compute scroll distance — total card width minus viewport width
      const scrollDistance = () => track.scrollWidth - window.innerWidth + 64;

      gsap.to(track, {
        x: () => -scrollDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          pin: true,
          // Transform-based pinning plays nicely with Lenis's transform scroll.
          pinType: 'transform',
          scrub: 1,
          start: 'top top',
          end: () => `+=${scrollDistance()}`,
          invalidateOnRefresh: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, [items, isLoading]);

  // Drag-vs-click detection. The section is scroll-pinned, but touch/mouse
  // gestures across the track can still register as clicks on the cards once
  // released. We track pointer travel and, if it crosses the threshold,
  // flip `data-suppress-click` on the track so the next bubbling click on a
  // card link is cancelled in ProductCard's `suppressIfDragged`.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let startX = 0;
    let startY = 0;
    let pointerDown = false;
    let dragged = false;

    const onPointerDown = (e: PointerEvent) => {
      pointerDown = true;
      dragged = false;
      startX = e.clientX;
      startY = e.clientY;
      track.removeAttribute('data-suppress-click');
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!pointerDown || dragged) return;
      const dx = Math.abs(e.clientX - startX);
      const dy = Math.abs(e.clientY - startY);
      if (dx > DRAG_THRESHOLD_PX || dy > DRAG_THRESHOLD_PX) {
        dragged = true;
        track.setAttribute('data-suppress-click', 'true');
      }
    };
    const onPointerEnd = () => {
      pointerDown = false;
      if (dragged) {
        // Clear after the click event has had a chance to fire and be
        // suppressed by the ProductCard handler.
        window.setTimeout(() => track.removeAttribute('data-suppress-click'), 50);
      }
    };

    track.addEventListener('pointerdown', onPointerDown);
    track.addEventListener('pointermove', onPointerMove);
    track.addEventListener('pointerup', onPointerEnd);
    track.addEventListener('pointercancel', onPointerEnd);
    track.addEventListener('pointerleave', onPointerEnd);

    return () => {
      track.removeEventListener('pointerdown', onPointerDown);
      track.removeEventListener('pointermove', onPointerMove);
      track.removeEventListener('pointerup', onPointerEnd);
      track.removeEventListener('pointercancel', onPointerEnd);
      track.removeEventListener('pointerleave', onPointerEnd);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden"
      aria-label="New Arrivals"
    >
      <div className="container-q pt-16 pb-8">
        <p className="text-label-mono text-[color:var(--color-gold)]">04 · Just In</p>
        <h2 className="font-[family-name:var(--font-editorial)] mt-2 text-3xl text-white md:text-5xl">
          New Arrivals
        </h2>
      </div>

      <div className="px-[clamp(16px,4vw,64px)] pb-24">
        <div
          ref={trackRef}
          className="flex gap-6 will-change-transform touch-pan-y"
          style={{ width: 'max-content' }}
        >
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="w-[300px] shrink-0" data-pin-card>
                  <ProductCardSkeleton />
                </div>
              ))
            : (items ?? []).map((p) => (
                <div key={p.id} className="w-[300px] shrink-0" data-pin-card>
                  <ProductCard product={p} />
                </div>
              ))}
        </div>
      </div>
    </section>
  );
}

function TrustBadges() {
  // Real, defensible figures only — no fabricated "happy customers"/ratings
  // (a payment-gateway / bank reviewer treats invented social proof as a red
  // flag). The styles count is the LIVE catalogue size, so it stays truthful
  // on its own as the catalogue grows.
  const { data: categories } = useCategories();
  const { data: productTotal } = useQuery({
    queryKey: ['stats', 'product-total'],
    queryFn: () => productsApi.list({ limit: 1 }),
    select: (r) => r.pagination.total,
    staleTime: 5 * 60_000,
  });
  // Round DOWN to the nearest 100 so "1,500+" is always an understatement of
  // the true count — never an overclaim.
  const stylesFloor = productTotal ? Math.floor(productTotal / 100) * 100 : 0;
  const categoryCount = categories?.length ?? 0;

  return (
    <section className="container-q section-q border-t border-[color:var(--color-gold)]/30 pt-16">
      <div className="grid grid-cols-2 gap-6 text-center md:grid-cols-4">
        {TRUST_BADGES.map((b) => (
          <RevealOnScroll key={b.label} direction="up">
            <div className="flex flex-col items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-full border border-[color:var(--color-gold)]/40 bg-[color:var(--color-gold)]/10 text-[color:var(--color-gold-light)]">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={b.icon} />
                </svg>
              </div>
              <span className="text-label-mono text-[color:var(--color-text-secondary)]">
                {b.label}
              </span>
            </div>
          </RevealOnScroll>
        ))}
      </div>

      <div className="mx-auto mt-16 grid max-w-xl grid-cols-2 gap-8 text-center">
        <div>
          <p className="font-[family-name:var(--font-display)] text-5xl text-white">
            {stylesFloor > 0 ? <CountUp to={stylesFloor} suffix="+" /> : '—'}
          </p>
          <p className="mt-2 text-sm text-[color:var(--color-text-muted)]">Styles in Catalogue</p>
        </div>
        <div>
          <p className="font-[family-name:var(--font-display)] text-5xl text-white">
            {categoryCount > 0 ? <CountUp to={categoryCount} /> : '—'}
          </p>
          <p className="mt-2 text-sm text-[color:var(--color-text-muted)]">Categories</p>
        </div>
      </div>
    </section>
  );
}

function FeaturedProductsSection() {
  const { data: featured, isLoading } = useFeaturedProducts(8);
  const openQuickView = useUIStore((s) => s.openQuickView);

  return (
    <section className="container-q section-q" aria-label="Featured products">
      <RevealOnScroll>
        <p className="text-label-mono text-[color:var(--color-gold)]">05 · Editor's Pick</p>
        <h2 className="font-[family-name:var(--font-editorial)] mt-2 text-3xl text-white md:text-5xl">
          Featured Products
        </h2>
      </RevealOnScroll>

      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
          : (featured ?? []).map((p) => (
              <ProductCard key={p.id} product={p} onQuickView={openQuickView} />
            ))}
      </div>
    </section>
  );
}

function BrandStory() {
  return (
    <section className="container-q section-q" aria-label="Brand Story">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <RevealOnScroll direction="left">
          <p className="text-label-mono text-[color:var(--color-gold)]">06 · Manifesto</p>
          <blockquote className="mt-4 font-[family-name:var(--font-editorial)] text-3xl italic leading-tight text-white md:text-5xl">
            "The Indian wardrobe is a runway. Every saree, every kurta carries a
            story stitched in 5,000 years of craft."
          </blockquote>
          <p className="mt-6 max-w-[520px] text-[color:var(--color-text-secondary)]">
            QuickXKart partners with master weavers across India to bring you
            heirloom-grade textiles paired with festival-ready silhouettes.
          </p>
          <div className="mt-8">
            <Button to="/about" variant="gold" size="lg">
              Read Our Story
            </Button>
          </div>
        </RevealOnScroll>

        <RevealOnScroll direction="right">
          {/* Animated wall of real featured products — replaces a second heavy
           *  Three.js canvas (better looks + net perf win). */}
          <ProductImageWall />
        </RevealOnScroll>
      </div>
    </section>
  );
}

function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = emailSchema.safeParse(email);
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? 'Invalid email');
      return;
    }
    setError(null);
    toast.success('Subscribed', `We'll keep you posted at ${email}`);
    setEmail('');
  };

  return (
    <section className="container-q section-q">
      <GlassCard className="mx-auto max-w-2xl p-10 text-center">
        <p className="text-label-mono text-[color:var(--color-gold-light)]">
          07 · Inner Circle
        </p>
        <h2 className="font-[family-name:var(--font-editorial)] mt-3 text-3xl text-white md:text-4xl">
          Be First in Line
        </h2>
        <p className="mt-3 text-[color:var(--color-text-secondary)]">
          Get early access to drops, festival collections and members-only
          discounts.
        </p>
        <form onSubmit={submit} className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error ?? undefined}
            className="flex-1"
            aria-label="Email address"
          />
          <Button type="submit" variant="gold" size="lg">
            Subscribe
          </Button>
        </form>
      </GlassCard>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Seo
        title="QuickXKart · Premium Indian Fashion · Wear the Statement"
        bareTitle
        description="QuickXKart — 100,000+ styles in ethnic, western & fusion fashion. Indian craft, global edge. COD, free returns, same-day dispatch."
        canonical="/"
        keywords="indian fashion, ethnic wear, western wear, fusion, sarees, kurtas, online shopping india, COD fashion"
        jsonLd={[
          {
            '@type': 'WebPage',
            name: 'QuickXKart — Premium Indian Fashion',
            url: 'https://quickxkart.com/',
            description:
              '100,000+ styles. Indian craft. Global edge. Premium fashion delivered across India.',
          },
        ]}
      />
      <HeroSection />
      <MarqueeStrip
        items={[
          'FREE DELIVERY ABOVE ₹999',
          'EASY 7-DAY RETURNS',
          'COD AVAILABLE',
          '10,000+ STYLES',
          'SAME-DAY DISPATCH',
        ]}
      />
      <FeaturedCollections />
      <CategoryShowcase />
      <NewArrivalsPinned />
      <TrustBadges />
      <FeaturedProductsSection />
      <BrandStory />
      <NewsletterSection />
    </>
  );
}

// Refresh ScrollTrigger after mount once images load — avoids pinned section drift
if (typeof window !== 'undefined') {
  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
  });
}
