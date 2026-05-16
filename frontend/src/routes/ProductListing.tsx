import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProducts } from '@/hooks/useProducts';
import { useUIStore } from '@/store/uiStore';
import { ProductFilters } from '@/components/product/ProductFilters';
import { ProductGrid } from '@/components/product/ProductGrid';
import { Button } from '@/components/ui/Button';
import type { ProductFilters as ProductFiltersType } from '@/types/api';

function paramsToFilters(params: URLSearchParams): ProductFiltersType {
  const filters: ProductFiltersType = {};
  const cat = params.get('category');
  if (cat) filters.categorySlug = cat;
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

export default function ProductListing() {
  const [params] = useSearchParams();
  const filters = useMemo(() => paramsToFilters(params), [params]);
  const openQuickView = useUIStore((s) => s.openQuickView);

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useProducts(filters);

  const items = useMemo(
    () => (data?.pages ?? []).flatMap((p) => p.items),
    [data]
  );

  return (
    <div className="container-q section-q">
      <header className="mb-10">
        <p className="text-label-mono text-[color:var(--color-gold)]">Catalog</p>
        <h1 className="font-[family-name:var(--font-editorial)] mt-2 text-3xl text-white md:text-5xl">
          All Products
        </h1>
      </header>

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
  );
}
