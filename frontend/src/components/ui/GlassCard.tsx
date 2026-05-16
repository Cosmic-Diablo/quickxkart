import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  /** Stronger glass — more visible surface (default false). */
  strong?: boolean;
  /** Allow hover-lift effect (default true). */
  interactive?: boolean;
}

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(function GlassCard(
  { strong, interactive = true, className, children, ...rest },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn(
        'glass-card',
        strong && 'glass-card-strong',
        interactive && 'hover:-translate-y-1 hover:[box-shadow:var(--shadow-glass-hover)]',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
});

interface PremiumCardProps extends HTMLAttributes<HTMLDivElement> {
  innerClassName?: string;
}

export const PremiumCard = forwardRef<HTMLDivElement, PremiumCardProps>(function PremiumCard(
  { className, innerClassName, children, ...rest },
  ref
) {
  return (
    <div ref={ref} className={cn('premium-card', className)} {...rest}>
      <div className={cn('premium-card-inner', innerClassName)}>{children}</div>
    </div>
  );
});
