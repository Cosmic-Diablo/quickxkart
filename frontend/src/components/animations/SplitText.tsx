import { createElement, useEffect, useRef, type ElementType, type ReactNode } from 'react';
import { gsap, ScrollTrigger, SplitText as GSAPSplitText } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/lenis';
import { cn } from '@/lib/cn';

interface SplitTextProps {
  /** Tag to render (default `h2`). */
  as?: ElementType;
  /** What to split into (default characters + words). */
  type?: 'chars' | 'words' | 'lines' | 'chars,words' | 'words,lines' | 'chars,words,lines';
  /** Animate on `mount` (immediate) or `scroll` (triggered when in view). */
  trigger?: 'mount' | 'scroll';
  /** Per-character/word stagger seconds. */
  stagger?: number;
  /** Total duration per element. */
  duration?: number;
  /** Initial y offset (px). */
  yFrom?: number;
  /** GSAP ease string. */
  ease?: string;
  /** Animation start delay. */
  delay?: number;
  /** ScrollTrigger start position when trigger='scroll'. */
  start?: string;
  className?: string;
  children: ReactNode;
}

/**
 * SplitText — wraps GSAP's SplitText plugin into a declarative React component.
 *
 * - Mount-trigger: animates immediately on first render.
 * - Scroll-trigger: animates when element enters viewport (default, `top 85%`).
 * - Cleans up SplitText DOM and ScrollTriggers on unmount.
 * - Respects prefers-reduced-motion: renders static text only.
 */
export function SplitText({
  as: Tag = 'h2',
  type = 'chars,words',
  trigger = 'scroll',
  stagger = 0.025,
  duration = 0.8,
  yFrom = 60,
  ease = 'power3.out',
  delay = 0,
  start = 'top 85%',
  className,
  children,
}: SplitTextProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) return;

    // `aria: 'hidden'` tells GSAP's SplitText to NOT add an aria-label to the
    // wrapped span. The parent heading (e.g. <h1>) already provides the visible
    // accessible name; GSAP's default `aria: 'auto'` injects an aria-label on a
    // <span> which has no valid role — fails axe rule `aria-prohibited-attr`.
    const split = new GSAPSplitText(el, { type, aria: 'hidden' });
    // Pick the deepest level requested.
    const targets =
      type.includes('chars') ? split.chars :
      type.includes('words') ? split.words :
      split.lines;

    const tween = gsap.from(targets, {
      yPercent: yFrom,
      opacity: 0,
      stagger,
      duration,
      ease,
      delay,
      ...(trigger === 'scroll'
        ? {
            scrollTrigger: {
              trigger: el,
              start,
              toggleActions: 'play none none none',
            },
          }
        : { paused: false }),
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      // Guard: only revert if element is still in the DOM. During navigation
      // React removes the node before the effect cleanup fires, which causes
      // GSAP's revert() to throw "removeChild: node is not a child".
      if (el.isConnected) split.revert();
    };
  }, [type, trigger, stagger, duration, yFrom, ease, delay, start]);

  // The PRD spec uses pixel y offsets; we use yPercent for consistency across
  // SplitText character heights. Convert: tested visually equivalent at ~60-80%.
  return createElement(
    Tag,
    { ref, className: cn('inline-block', className) },
    children
  );
}

/**
 * Char-stagger reveal optimized for hero headlines (PRD §7.1.2 — 0.025s
 * stagger, 60→0 y, opacity, 800ms power3.out).
 */
export function HeroSplitText({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <SplitText
      as="span"
      type="chars,words"
      trigger="mount"
      stagger={0.025}
      duration={0.8}
      yFrom={80}
      ease="back.out(1.4)"
      className={className}
    >
      {children}
    </SplitText>
  );
}

// Re-export ScrollTrigger so consumers can compose without importing GSAP directly.
export { ScrollTrigger };
