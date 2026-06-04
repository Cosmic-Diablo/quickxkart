import { useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useCategory, useProducts } from '@/hooks/useProducts';
import { useUIStore } from '@/store/uiStore';
import { ProductFilters } from '@/components/product/ProductFilters';
import { ProductGrid, ProductGridSkeletonInline } from '@/components/product/ProductGrid';
import { Button } from '@/components/ui/Button';
import { Seo, seoUtils } from '@/components/seo';
import { cloudinaryUrl } from '@/lib/cloudinary';
import type { ProductFilters as ProductFiltersType } from '@/types/api';

function paramsToFilters(params: URLSearchParams, categoryId?: number): ProductFiltersType {
  const filters: ProductFiltersType = {};
  if (categoryId) filters.categoryId = categoryId;
  // Curated subcategory refinement (e.g. /category/men?q=hoodie). `label` is a
  // display-only param (handled in the component) and intentionally NOT a filter.
  const q = params.get('q');
  if (q) filters.q = q;
  const minPrice = params.get('minPrice');
  if (minPrice) filters.minPrice = Number(minPrice);
  const maxPrice = params.get('maxPrice');
  if (maxPrice) filters.maxPrice = Number(maxPrice);
  const sizes = params.getAll('size');
  if (sizes.length) filters.size = sizes;
  const colors = params.getAll('color');
  if (colors.length) filters.color = colors;
  const sort = params.get('sort');
  if (sort) filters.sort = sort as ProductFiltersType['sort'];
  filters.limit = 20;
  return filters;
}

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const [params] = useSearchParams();
  const openQuickView = useUIStore((s) => s.openQuickView);
  const { data: category, isLoading: catLoading } = useCategory(slug);

  // Curated subcategories pass a human label (e.g. "Hoodies") so the page reads
  // as a real subcategory — title is the label, the parent category is the eyebrow.
  const label = params.get('label') ?? undefined;
  const displayTitle = label ?? category?.name ?? slug;

  const filters = useMemo(
    () => paramsToFilters(params, category?.id),
    [params, category?.id]
  );

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useProducts(filters);

  const items = useMemo(
    () => (data?.pages ?? []).flatMap((p) => p.items),
    [data]
  );

  // Keep the OG image (for social sharing) but no longer paint the category
  // photo across the hero — replaced with a branded watermark treatment for a
  // cleaner, more premium look.
  const heroOg = cloudinaryUrl(category?.imageUrl, { width: 1200, crop: 'fill' });

  const seoTitle = displayTitle
    ? `${displayTitle} — Shop Online`
    : 'Category';
  const seoDescription = category?.description
    ? category.description.slice(0, 160)
    : `Shop ${displayTitle ?? 'fashion'} at QuickXKart — premium Indian fashion with COD, free returns and same-day dispatch.`;

  const breadcrumbSchema: Record<string, unknown> = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${seoUtils.siteUrl}/` },
      {
        '@type': 'ListItem',
        position: 2,
        name: category?.name ?? slug ?? 'Category',
        item: `${seoUtils.siteUrl}/category/${slug ?? ''}`,
      },
      // Third crumb only when viewing a curated subcategory refinement.
      ...(label
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: label,
              item: `${seoUtils.siteUrl}/category/${slug ?? ''}?q=${encodeURIComponent(params.get('q') ?? '')}`,
            },
          ]
        : []),
    ],
  };
  const collectionSchema: Record<string, unknown> = {
    '@type': 'CollectionPage',
    name: category?.name ?? slug,
    description: category?.description ?? seoDescription,
    url: `${seoUtils.siteUrl}/category/${slug ?? ''}`,
    numberOfItems: items.length,
  };

  return (
    <div>
      <Seo
        title={seoTitle}
        description={seoDescription}
        canonical={`/category/${slug ?? ''}`}
        image={heroOg ?? undefined}
        jsonLd={[collectionSchema, breadcrumbSchema]}
      />

      {/* Hero banner — branded watermark treatment.
       *  Cosmic radial gradient for the deep-space backdrop, hairline gold
       *  bottom accent for the festive thread, and a giant "QUICKXKART"
       *  wordmark behind the category title for premium identity. No photo
       *  background — the category content speaks for itself below. */}
      <section
        className="relative isolate overflow-hidden"
        style={{ minHeight: '320px' }}
        aria-label={category?.name ? `${category.name} category` : 'Category'}
      >
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 70% 40%, rgba(212,0,106,0.22) 0%, rgba(11,29,110,0.55) 38%, #05061a 80%)',
          }}
        />
        {/* Subtle film grain via SVG noise */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.55'/></svg>\")",
          }}
        />

        {/* Centered QUICKXKART watermark — editorial serif, soft fill, no
         *  outline stroke. Scales to fit common viewport widths so the word
         *  never bleeds off the edges. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <span
            className="select-none whitespace-nowrap text-center font-[family-name:var(--font-editorial)] italic leading-none tracking-[-0.02em]"
            style={{
              fontSize: 'clamp(72px, 13vw, 200px)',
              color: 'rgba(255,255,255,0.05)',
              fontWeight: 500,
            }}
          >
            QuickXKart
          </span>
        </div>

        {/* Bottom fade so the watermark melts into the page */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[color:var(--color-bg-deep)]"
        />
        {/* Hairline gold festive thread */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-px"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(200,150,62,0.5) 50%, transparent 100%)',
          }}
        />

        <div className="container-q relative z-10 flex min-h-[320px] flex-col justify-center py-16">
          <p className="text-label-mono text-[color:var(--color-gold-light)]">
            {label ? category?.name ?? 'Category' : 'Category'}
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-5xl uppercase tracking-tight text-white md:text-7xl">
            {catLoading ? 'Loading...' : displayTitle}
          </h1>
          {/* Parent-category blurb is only meaningful on the full category page. */}
          {!label && category?.description && (
            <p className="mt-4 max-w-[720px] text-[color:var(--color-text-secondary)]">
              {category.description}
            </p>
          )}
        </div>
      </section>

      <div className="container-q section-q">
        <div className="mb-6 flex items-center justify-between gap-4 lg:hidden">
          <ProductFilters variant="inline" />
          <p className="text-sm text-[color:var(--color-text-muted)]">
            {items.length} item{items.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <ProductFilters variant="sidebar" />

          <div>
            <ProductGrid
              products={items}
              isLoading={isLoading && items.length === 0}
              onQuickView={openQuickView}
              skeletonCount={12}
            />

            {/* Appended skeleton row so the next page's area never looks empty
             *  while it's loading — keeps the grid from flashing blank. */}
            {isFetchingNextPage && (
              <div className="mt-6">
                <ProductGridSkeletonInline count={4} />
              </div>
            )}

            {hasNextPage && (
              <div className="mt-12 flex justify-center">
                <Button
                  onClick={() => fetchNextPage()}
                  isLoading={isFetchingNextPage}
                  variant="secondary"
                  size="lg"
                >
                  Load More
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
