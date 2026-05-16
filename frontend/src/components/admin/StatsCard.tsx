import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface StatsCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  description?: string;
  trend?: { value: number; isPositive: boolean };
  className?: string;
}

/**
 * StatsCard — lightweight dashboard metric widget.
 * No heavy 3D / GSAP animations — performance-conscious admin.
 */
export function StatsCard({
  title,
  value,
  icon,
  description,
  trend,
  className,
}: StatsCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-white/10 bg-[color:var(--color-bg-surface)] p-6 transition-shadow hover:shadow-lg',
        className
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-[12px] font-[family-name:var(--font-label)] uppercase tracking-[0.1em] text-[color:var(--color-text-muted)]">
            {title}
          </p>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-white">
            {value}
          </p>
          {description && (
            <p className="mt-0.5 text-[13px] text-[color:var(--color-text-secondary)]">
              {description}
            </p>
          )}
          {trend && (
            <p
              className={cn(
                'mt-1 text-[12px] font-[family-name:var(--font-label)] font-medium',
                trend.isPositive
                  ? 'text-[color:var(--color-success)]'
                  : 'text-[color:var(--color-error)]'
              )}
            >
              {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
            </p>
          )}
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[color:var(--color-brand-magenta)]/15 text-[color:var(--color-brand-magenta)]">
          {icon}
        </div>
      </div>
    </div>
  );
}
