import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/api/products.api';
import { productImageSrcSet } from '@/lib/cloudinary';
import { prefersReducedMotion } from '@/lib/lenis';

interface CategoryCardMediaProps {
  categoryId: number;
}

/**
 * Crossfading slideshow of REAL product photos for a Universe card.
 *
 * Fetches a few products in the category and cycles their primary images as an
 * absolute background layer (the card keeps its own gradient overlay, badge and
 * name on top). Only products that actually have images contribute, so a
 * still-being-scraped category renders nothing here and the card's gradient
 * shows through — a graceful fallback. Respects reduced-motion (holds frame 1).
 */
export function CategoryCardMedia({ categoryId }: CategoryCardMediaProps) {
  const { data } = useQuery({
    queryKey: ['category-preview', categoryId],
    queryFn: () => productsApi.list({ categoryId, limit: 5 }),
    staleTime: 5 * 60_000,
  });

  const images = (data?.items ?? [])
    .filter((p) => p.images && p.images.length > 0)
    .map((p) => productImageSrcSet(p.images, 600).src)
    .slice(0, 5);

  const [index, setIndex] = useState(0);
  const reduced = prefersReducedMotion();

  useEffect(() => {
    if (reduced || images.length <= 1) return;
    const id = window.setInterval(
      () => setIndex((prev) => (prev + 1) % images.length),
      3500
    );
    return () => window.clearInterval(id);
  }, [reduced, images.length]);

  // No real imagery yet → let the card's gradient fallback show through.
  if (images.length === 0) return null;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {images.map((src, i) => (
        <img
          key={i}
          src={src}
          alt=""
          loading="lazy"
          className={`absolute inset-0 h-full w-full rounded-2xl object-cover transition-[opacity,transform] duration-[1400ms] ease-[cubic-bezier(0.25,0.1,0.25,1)] group-hover:scale-110 ${
            i === index ? 'scale-105 opacity-40' : 'scale-100 opacity-0'
          }`}
        />
      ))}
    </div>
  );
}
