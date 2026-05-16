import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/lenis';
import { cn } from '@/lib/cn';

interface ParallaxLayerProps {
  /** Multiplier — 0.2 (slow), 0.5 (medium), 0.8 (fast). Negative = inverted direction. */
  speed?: number;
  /** Direction of parallax (default 'y'). */
  axis?: 'x' | 'y';
  className?: string;
  children: ReactNode;
}

/**
 * Parallax wrapper using GSAP ScrollTrigger with `scrub: true` so motion
 * is locked to scroll position (no lag). Used in BrandStory section
 * (PRD §7.1.8 — 0.2x / 0.5x / 0.8x staggered images).
 */
export function ParallaxLayer({ speed = 0.5, axis = 'y', className, children }: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) return;

    // Distance is a percentage so larger viewports parallax further.
    const distance = 30 * speed; // -30%..+30% over scroll range

    const props = axis === 'y' ? { yPercent: -distance } : { xPercent: -distance };

    const tween = gsap.fromTo(
      el,
      axis === 'y' ? { yPercent: distance } : { xPercent: distance },
      {
        ...props,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [speed, axis]);

  return (
    <div ref={ref} className={cn(className)} style={{ willChange: 'transform' }}>
      {children}
    </div>
  );
}
