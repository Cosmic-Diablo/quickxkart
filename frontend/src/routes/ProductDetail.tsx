import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useProduct } from '@/hooks/useProducts';
import { useAddToCart } from '@/hooks/useCart';
import { useCartStore } from '@/store/cartStore';
import { toast } from '@/store/uiStore';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { Badge } from '@/components/ui/Badge';
import { StarRating } from '@/components/ui/StarRating';
import { PriceDisplay } from '@/components/ui/PriceDisplay';
import { SizeGuide } from '@/components/ui/SizeGuide';
import { ProductImageGallery } from '@/components/product/ProductImageGallery';
import { ProductVariantSelector } from '@/components/product/ProductVariantSelector';
import { ProductReviews } from '@/components/product/ProductReviews';
import { RelatedProducts } from '@/components/product/RelatedProducts';
import { Seo, seoUtils } from '@/components/seo';
import { effectivePricePaise } from '@/types/product';
import { scrollTo } from '@/lib/lenis';
import { cloudinaryUrl } from '@/lib/cloudinary';

interface AccordionRowProps {
  title: string;
  body: React.ReactNode;
  defaultOpen?: boolean;
}

function AccordionRow({ title, body, defaultOpen = false }: AccordionRowProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-white/[0.06]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-4 text-left"
      >
        <span className="font-[family-name:var(--font-editorial)] text-base text-white">
          {title}
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`text-[color:var(--color-text-muted)] transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
            className="overflow-hidden"
          >
            <div className="pb-4 text-[14px] leading-relaxed text-[color:var(--color-text-secondary)]">
              {body}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ShareRow({ url, name }: { url: string; name: string }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied');
    } catch {
      toast.error('Could not copy link');
    }
  };
  const wa = `https://wa.me/?text=${encodeURIComponent(`${name} — ${url}`)}`;
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={copy}
        className="inline-flex h-9 items-center gap-2 rounded-md border border-white/15 px-3 text-[12px] text-[color:var(--color-text-secondary)] transition-colors hover:bg-white/5 hover:text-white"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.72" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.72-1.72" />
        </svg>
        Copy link
      </button>
      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-9 items-center gap-2 rounded-md border border-white/15 px-3 text-[12px] text-[color:var(--color-text-secondary)] transition-colors hover:bg-white/5 hover:text-white"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M20.5 3.5A11 11 0 0 0 3.5 18.4L3 22l3.7-1A11 11 0 1 0 20.5 3.5zM12 20a8 8 0 0 1-4-1l-3 1 1-3a8 8 0 1 1 6 3z" />
        </svg>
        WhatsApp
      </a>
    </div>
  );
}

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data: product, isLoading } = useProduct(slug);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
  const [qty, setQty] = useState(1);

  const addToCart = useAddToCart();
  const isPending = useCartStore((s) =>
    selectedVariantId ? s.isPending(selectedVariantId) : false
  );

  useEffect(() => {
    if (product?.variants?.[0] && selectedVariantId === null) {
      const firstActive =
        product.variants.find((v) => v.status === 'ACTIVE' && v.stock > 0) ??
        product.variants[0];
      if (firstActive) setSelectedVariantId(firstActive.id);
    }
  }, [product?.id, product?.variants, selectedVariantId]);

  if (isLoading || !product) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const selectedVariant = product.variants?.find((v) => v.id === selectedVariantId);
  const price = effectivePricePaise(product, selectedVariant);
  const hasDiscount =
    product.discountedPrice !== null && product.discountedPrice < product.basePrice;
  const isOOS = !selectedVariant || selectedVariant.stock <= 0 || selectedVariant.status !== 'ACTIVE';

  // Build Product + BreadcrumbList JSON-LD for Google product-rich-result eligibility
  const primaryImage = product.images?.find((i) => i.isPrimary) ?? product.images?.[0];
  const productOgImage = primaryImage
    ? cloudinaryUrl(primaryImage.url, { width: 1200, crop: 'fill' }) ?? primaryImage.url
    : undefined;
  const inStock = product.variants?.some((v) => v.stock > 0 && v.status === 'ACTIVE') ?? false;
  const productSchema: Record<string, unknown> = {
    '@type': 'Product',
    name: product.name,
    description: product.description,
    sku: selectedVariant?.sku ?? undefined,
    brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
    image: productOgImage ? [productOgImage] : undefined,
    aggregateRating:
      product.reviewCount > 0
        ? {
            '@type': 'AggregateRating',
            ratingValue: product.averageRating.toFixed(1),
            reviewCount: product.reviewCount,
          }
        : undefined,
    offers: {
      '@type': 'Offer',
      url: `${seoUtils.siteUrl}/products/${product.slug}`,
      priceCurrency: 'INR',
      price: (price / 100).toFixed(2),
      availability: inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };
  const breadcrumbSchema: Record<string, unknown> = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${seoUtils.siteUrl}/` },
      ...(product.category
        ? [
            {
              '@type': 'ListItem',
              position: 2,
              name: product.category.name,
              item: `${seoUtils.siteUrl}/category/${product.category.slug}`,
            },
          ]
        : []),
      {
        '@type': 'ListItem',
        position: product.category ? 3 : 2,
        name: product.name,
        item: `${seoUtils.siteUrl}/products/${product.slug}`,
      },
    ],
  };

  const addToCartHandler = () => {
    if (!selectedVariantId) return;
    addToCart.mutate({ variantId: selectedVariantId, quantity: qty });
  };

  const buyNow = () => {
    if (!selectedVariantId) return;
    addToCart.mutate(
      { variantId: selectedVariantId, quantity: qty },
      { onSuccess: () => navigate('/checkout') }
    );
  };

  return (
    <div className="container-q section-q">
      <Seo
        title={`${product.name}${product.brand ? ` by ${product.brand}` : ''}`}
        description={product.description.slice(0, 160)}
        canonical={`/products/${product.slug}`}
        image={productOgImage}
        ogType="product"
        jsonLd={[productSchema, breadcrumbSchema]}
      />

      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-[13px] text-[color:var(--color-text-muted)]">
        <Link to="/" className="hover:text-white">Home</Link>
        <span>/</span>
        {product.category && (
          <>
            <Link to={`/category/${product.category.slug}`} className="hover:text-white">
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-white">{product.name}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-[1fr_480px]">
        {/* Left: Gallery */}
        <ProductImageGallery
          images={product.images ?? []}
          productName={product.name}
          activeImageUrl={selectedVariant?.imageUrl ?? null}
        />

        {/* Right: Info */}
        <div className="flex flex-col gap-6">
          {product.brand && (
            <p className="text-label-mono text-[color:var(--color-gold-light)]">
              {product.brand}
            </p>
          )}

          <h1 className="font-[family-name:var(--font-editorial)] text-3xl text-white md:text-4xl">
            {product.name}
          </h1>

          {product.reviewCount > 0 && (
            <button
              type="button"
              onClick={() => scrollTo('#reviews', { offset: -80 })}
              className="flex items-center gap-3 text-left"
            >
              <StarRating value={product.averageRating} size={16} />
              <span className="text-sm text-[color:var(--color-text-secondary)] hover:text-white">
                {product.averageRating.toFixed(1)} · {product.reviewCount} review
                {product.reviewCount === 1 ? '' : 's'}
              </span>
            </button>
          )}

          <motion.div layout transition={{ duration: 0.3 }}>
            <PriceDisplay
              paise={price}
              originalPaise={hasDiscount ? product.basePrice : null}
              gstRate={product.gstRate}
              size="xl"
              layout="stacked"
            />
          </motion.div>

          <ProductVariantSelector
            variants={product.variants ?? []}
            selectedVariantId={selectedVariantId}
            onSelect={setSelectedVariantId}
          />

          {/* Size guide link */}
          <SizeGuide />


          {/* Quantity */}
          <div className="flex items-center gap-4">
            <span className="text-label-mono text-[color:var(--color-text-muted)]">
              Quantity
            </span>
            <div className="inline-flex items-center rounded-md border border-white/15 bg-white/[0.03]">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="inline-flex h-10 w-10 items-center justify-center text-[color:var(--color-text-secondary)] hover:bg-white/5 hover:text-white"
              >
                −
              </button>
              <span className="inline-flex h-10 min-w-10 items-center justify-center px-3 font-[family-name:var(--font-label)] text-white">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(selectedVariant?.stock ?? 99, q + 1))}
                aria-label="Increase quantity"
                className="inline-flex h-10 w-10 items-center justify-center text-[color:var(--color-text-secondary)] hover:bg-white/5 hover:text-white"
              >
                +
              </button>
            </div>
            {selectedVariant && selectedVariant.stock > 0 && selectedVariant.stock <= 5 && (
              <Badge variant="warning">Only {selectedVariant.stock} left</Badge>
            )}
          </div>

          {/* CTAs */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              variant="primary"
              size="lg"
              block
              onClick={addToCartHandler}
              isLoading={isPending}
              disabled={isOOS}
            >
              {isOOS ? 'Out of Stock' : 'Add to Cart'}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              block
              onClick={buyNow}
              disabled={isOOS}
            >
              Buy Now
            </Button>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3 border-y border-white/[0.06] py-4 text-center">
            {[
              { label: 'COD Available', icon: 'M3 12h18M3 12a9 9 0 0 1 18 0M12 3v18' },
              { label: '7-Day Returns', icon: 'M3 7l3-3 3 3M6 4v9a4 4 0 0 0 4 4h11' },
              { label: 'Secure Pay', icon: 'M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-4z' },
            ].map((b) => (
              <div key={b.label} className="flex flex-col items-center gap-1">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="text-[color:var(--color-gold-light)]" aria-hidden>
                  <path d={b.icon} />
                </svg>
                <span className="text-[11px] text-[color:var(--color-text-muted)]">
                  {b.label}
                </span>
              </div>
            ))}
          </div>

          {/* Accordions */}
          <div className="flex flex-col">
            <AccordionRow
              title="Description"
              body={<p>{product.description}</p>}
              defaultOpen
            />
            {(product.material || product.fabric || product.careInstructions) && (
              <AccordionRow
                title="Material & Care"
                body={
                  <ul className="flex flex-col gap-1">
                    {product.material && <li>Material: {product.material}</li>}
                    {product.fabric && <li>Fabric: {product.fabric}</li>}
                    {product.careInstructions && <li>Care: {product.careInstructions}</li>}
                  </ul>
                }
              />
            )}
            <AccordionRow
              title="Shipping & Returns"
              body={
                <p>
                  Free delivery on orders above ₹999. 7-day easy returns. Cash
                  on Delivery available across most pincodes.
                </p>
              }
            />
          </div>

          <ShareRow
            url={typeof window !== 'undefined' ? window.location.href : ''}
            name={product.name}
          />
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-20">
        <ProductReviews
          productId={product.id}
          averageRating={product.averageRating}
          reviewCount={product.reviewCount}
        />
      </div>

      {/* Related products */}
      <div className="mt-20">
        <RelatedProducts
          categoryId={product.categoryId}
          excludeProductId={product.id}
        />
      </div>

      {/* Sticky mobile add-to-cart bar — only renders below md.
          Sits above the bottom safe-area on iOS. */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[color:var(--color-bg-deep)]/95 backdrop-blur-md md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        aria-label="Quick add to cart"
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] uppercase tracking-[0.18em] text-[color:var(--color-text-muted)]">
              {selectedVariant?.size && selectedVariant?.color
                ? `${selectedVariant.size} · ${selectedVariant.color}`
                : 'Select size'}
            </p>
            <PriceDisplay
              paise={price}
              originalPaise={hasDiscount ? product.basePrice : null}
              size="md"
              layout="inline"
            />
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={addToCartHandler}
            isLoading={isPending}
            disabled={isOOS}
            noMagnetic
          >
            {isOOS ? 'Sold Out' : 'Add to Cart'}
          </Button>
        </div>
      </div>

      {/* Reserve room for the sticky bar so content isn't covered on mobile */}
      <div aria-hidden className="h-20 md:hidden" />
    </div>
  );
}
