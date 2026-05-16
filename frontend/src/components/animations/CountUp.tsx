import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/lenis';
import { cn } from '@/lib/cn';

interface CountUpProps {
  /** Target final value. */
  to: number;
  /** Starting value (default 0). */
  from?: number;
  /** Animation duration in seconds (default 2). */
  duration?: number;
  /** Format function — default Intl.NumberFormat('en-IN'). */
  format?: (value: number) => string;
  /** Optional prefix (₹, +, etc.). */
  prefix?: string;
  /** Optional suffix (+, %, K, etc.). */
  suffix?: string;
  /** Triggers count when scrolled into view (default true). */
  scrollTrigger?: boolean;
  className?: string;
}

const defaultFormat = (v: number) =>
  new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(v);

/**
 * CountUp — animated number that triggers on viewport entry.
 * Used in TrustBadges (PRD §7.1.7).
 */
export function CountUp({
  to,
  from = 0,
  duration = 2,
  format = defaultFormat,
  prefix = '',
  suffix = '',
  scrollTrigger: useScroll = true,
  className,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState<string>(format(from));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      setDisplay(format(to));
      return;
    }
    const value = { v: from };
    const tween = gsap.to(value, {
      v: to,
      duration,
      ease: 'power2.out',
      onUpdate: () => setDisplay(format(value.v)),
      ...(useScroll
        ? {
            scrollTrigger: {
              trigger: el,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        : {}),
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [from, to, duration, format, useScroll]);

  return (
    <span ref={ref} className={cn(className)}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

// Re-export for tree-shaking ergonomics.
export { ScrollTrigger };
