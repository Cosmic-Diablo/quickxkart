import { useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useCategory, useProducts } from '@/hooks/useProducts';
import { useUIStore } from '@/store/uiStore';
import { ProductFilters } from '@/components/product/ProductFilters';
import { ProductGrid } from '@/components/product/ProductGrid';
import { Button } from '@/components/ui/Button';
import { Seo, seoUtils } from '@/components/seo';
import { cloudinaryUrl } from '@/lib/cloudinary';
import type { ProductFilters as ProductFiltersType } from '@/types/api';

function paramsToFilters(params: URLSearchParams, categoryId?: number): ProductFiltersType {
  const filters: ProductFiltersType = {};
  if (categoryId) filters.categoryId = categoryId;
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

  const heroImg = cloudinaryUrl(category?.imageUrl, { width: 1600, crop: 'fill' });
  const heroOg = cloudinaryUrl(category?.imageUrl, { width: 1200, crop: 'fill' });

  const seoTitle = category?.name
    ? `${category.name} — Shop Online`
    : 'Category';
  const seoDescription = category?.description
    ? category.description.slice(0, 160)
    : `Shop ${category?.name ?? slug ?? 'fashion'} at QuickXKart — premium Indian fashion with COD, free returns and same-day dispatch.`;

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

      {/* Hero banner */}
      <section
        className="relative isolate overflow-hidden"
        style={{ minHeight: '320px' }}
      >
        {heroImg && (
          <img
            src={heroImg}
            alt=""
            aria-hidden
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[color:var(--color-bg-deep)]/40 to-[color:var(--color-bg-deep)]" />
        <div className="container-q relative z-10 flex min-h-[320px] flex-col justify-center py-16">
          <p className="text-label-mono text-[color:var(--color-gold-light)]">Category</p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-5xl uppercase tracking-tight text-white md:text-7xl">
            {catLoading ? 'Loading...' : category?.name ?? slug}
          </h1>
          {category?.description && (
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
