import { useEffect, useRef, type ReactNode, type HTMLAttributes } from 'react';
import { gsap } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/lenis';
import { cn } from '@/lib/cn';

interface MagneticButtonProps extends HTMLAttributes<HTMLDivElement> {
  /** Maximum outer translation (px) at edge of element. Default 18. */
  strength?: number;
  /** Inner content multiplier — keeps inner offset smaller for depth. Default 0.6. */
  innerStrength?: number;
  /** Render as inline-block (default) or block. */
  block?: boolean;
  children: ReactNode;
}

/**
 * Standalone magnetic-host wrapper. Use when you need the magnetic effect
 * on something that isn't a Button (e.g. anchor tag, icon-only button, card).
 *
 * For semantic <button> elements, prefer the built-in magnetic logic in
 * `<Button>` — it includes the same effect plus disabled-state handling.
 */
export function MagneticButton({
  strength = 18,
  innerStrength = 0.6,
  block = false,
  className,
  children,
  ...rest
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    const inner = innerRef.current;
    if (!el || !inner) return;
    if (prefersReducedMotion()) return;
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'expo.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'expo.out' });
    const ixTo = gsap.quickTo(inner, 'x', { duration: 0.6, ease: 'expo.out' });
    const iyTo = gsap.quickTo(inner, 'y', { duration: 0.6, ease: 'expo.out' });

    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const max = strength;
      const xClamped = Math.max(-max, Math.min(max, dx * 0.4));
      const yClamped = Math.max(-max, Math.min(max, dy * 0.4));
      xTo(xClamped);
      yTo(yClamped);
      ixTo(xClamped * innerStrength);
      iyTo(yClamped * innerStrength);
    };
    const onLeave = () => {
      xTo(0); yTo(0); ixTo(0); iyTo(0);
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, [strength, innerStrength]);

  return (
    <div
      ref={ref}
      className={cn('magnetic-host', block ? 'block' : 'inline-block', className)}
      {...rest}
    >
      <span ref={innerRef} className="block pointer-events-none">
        {children}
      </span>
    </div>
  );
}
