import {
  forwardRef,
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { gsap } from '@/lib/gsap';
import { cn } from '@/lib/cn';
import { prefersReducedMotion } from '@/lib/lenis';

type Variant = 'primary' | 'secondary' | 'ghost' | 'gold' | 'danger' | 'glass';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  /** Disables magnetic hover (auto-disabled on mobile/reduced-motion). */
  noMagnetic?: boolean;
  /** Full-width container. */
  block?: boolean;
}

const variantStyles: Record<Variant, string> = {
  primary:
    'bg-[color:var(--color-brand-magenta)] text-white hover:bg-[color:var(--color-brand-magenta-light)] shadow-[var(--shadow-magenta-glow)]',
  secondary:
    'border border-[color:var(--color-brand-magenta)] text-[color:var(--color-brand-magenta)] hover:bg-[color:var(--color-brand-magenta)]/10',
  ghost:
    'text-[color:var(--color-text-secondary)] hover:text-white hover:bg-white/5',
  gold:
    'bg-gradient-to-br from-[color:var(--color-gold)] to-[color:var(--color-gold-light)] text-[color:var(--color-bg-deep)] font-semibold shadow-[var(--shadow-gold-glow)] hover:brightness-110',
  danger:
    'bg-[color:var(--color-error)] text-white hover:bg-[color:var(--color-error)]/85',
  glass:
    'glass-card text-white hover:bg-white/10',
};

const sizeStyles: Record<Size, string> = {
  sm: 'h-9 px-4 text-[13px] rounded-md gap-2',
  md: 'h-11 px-6 text-[14px] rounded-md gap-2',
  lg: 'h-14 px-8 text-[15px] rounded-md gap-3',
};

const Spinner = () => (
  <span
    className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
    aria-hidden
  />
);

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    isLoading = false,
    leftIcon,
    rightIcon,
    noMagnetic = false,
    block = false,
    className,
    children,
    disabled,
    type = 'button',
    onMouseLeave,
    onMouseMove,
    ...rest
  },
  ref
) {
  const localRef = useRef<HTMLButtonElement | null>(null);
  const innerRef = useRef<HTMLSpanElement | null>(null);

  // Combine forwarded + local ref
  useEffect(() => {
    if (typeof ref === 'function') ref(localRef.current);
    else if (ref) (ref as { current: HTMLButtonElement | null }).current = localRef.current;
  }, [ref]);

  // Magnetic effect — cursor-following translate on hover.
  useEffect(() => {
    const el = localRef.current;
    const inner = innerRef.current;
    if (!el || !inner) return;
    if (noMagnetic) return;
    if (prefersReducedMotion()) return;
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'expo.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'expo.out' });
    const ixTo = gsap.quickTo(inner, 'x', { duration: 0.5, ease: 'expo.out' });
    const iyTo = gsap.quickTo(inner, 'y', { duration: 0.5, ease: 'expo.out' });

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      // Outer translate: subtle magnetism (max 18px)
      xTo(dx * 0.25);
      yTo(dy * 0.4);
      // Inner content drifts slightly more — depth illusion
      ixTo(dx * 0.12);
      iyTo(dy * 0.18);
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
  }, [noMagnetic]);

  return (
    <button
      ref={localRef}
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        'magnetic-host relative inline-flex items-center justify-center font-[family-name:var(--font-body)] font-medium tracking-wide',
        'transition-[color,background-color,border-color,box-shadow,filter] duration-300 ease-out',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-brand-magenta)]',
        sizeStyles[size],
        variantStyles[variant],
        block && 'w-full',
        className
      )}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      {...rest}
    >
      <span ref={innerRef} className="inline-flex items-center gap-[inherit] pointer-events-none">
        {isLoading ? <Spinner /> : leftIcon}
        <span>{children}</span>
        {rightIcon}
      </span>
    </button>
  );
});
