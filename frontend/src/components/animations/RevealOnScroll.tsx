import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { gsap } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/lenis';
import { cn } from '@/lib/cn';

type Direction = 'up' | 'down' | 'left' | 'right' | 'fade';

interface RevealOnScrollProps {
  direction?: Direction;
  /** Distance in px (signed by direction). */
  distance?: number;
  duration?: number;
  delay?: number;
  /** Stagger time when wrapping multiple children (set `staggerChildren=true`). */
  stagger?: number;
  /** When true, animate the direct children one-by-one with `stagger`. */
  staggerChildren?: boolean;
  start?: string;
  className?: string;
  as?: 'div' | 'section' | 'article' | 'ul' | 'li';
  children: ReactNode;
}

const dirToTransform: Record<Direction, { x?: number; y?: number; opacity?: number }> = {
  up:    { y: 60, opacity: 0 },
  down:  { y: -60, opacity: 0 },
  left:  { x: 60, opacity: 0 },
  right: { x: -60, opacity: 0 },
  fade:  { opacity: 0 },
};

/**
 * Reveal-on-scroll wrapper — GSAP ScrollTrigger, plays once.
 * Set `staggerChildren` to animate direct DOM children with a per-child delay
 * (used for grid card reveals — PRD §7.1.4).
 */
export function RevealOnScroll({
  direction = 'up',
  distance,
  duration = 0.8,
  delay = 0,
  stagger = 0.08,
  staggerChildren = false,
  start = 'top 85%',
  className,
  as: Tag = 'div',
  children,
}: RevealOnScrollProps) {
  const ref = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const targets = staggerChildren ? Array.from(el.children) as HTMLElement[] : el;
      const from = { ...dirToTransform[direction] };
      if (distance !== undefined) {
        if ('y' in from && from.y !== undefined) from.y = direction === 'down' ? -distance : distance;
        if ('x' in from && from.x !== undefined) from.x = direction === 'right' ? -distance : distance;
      }

      gsap.from(targets, {
        ...from,
        duration,
        delay,
        ease: 'power3.out',
        stagger: staggerChildren ? stagger : undefined,
        scrollTrigger: {
          trigger: el,
          start,
          toggleActions: 'play none none none',
        },
      });
    }, el);

    return () => ctx.revert();
  }, [direction, distance, duration, delay, stagger, staggerChildren, start]);

  return (
    <Tag ref={ref as never} className={cn(className)}>
      {children}
    </Tag>
  );
}
