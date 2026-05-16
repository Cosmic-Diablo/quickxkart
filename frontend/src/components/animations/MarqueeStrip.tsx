import { Fragment, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface MarqueeStripProps {
  items: ReadonlyArray<string | ReactNode>;
  /** Marquee speed (smaller = faster). Default 28 (seconds for one cycle). */
  duration?: number;
  /** Bullet glyph between items (default •). */
  separator?: ReactNode;
  /** Theme — gold-on-dark (default) or magenta. */
  variant?: 'gold' | 'magenta';
  className?: string;
}

/**
 * Infinite horizontal marquee — the dark bar with gold caps under the hero
 * (PRD §7.1.3). Pure CSS animation (no JS) so it stays smooth even when the
 * main thread is busy.
 *
 * Items render twice in the track so the loop appears seamless.
 */
export function MarqueeStrip({
  items,
  duration = 28,
  separator = '·',
  variant = 'gold',
  className,
}: MarqueeStripProps) {
  const colorClass =
    variant === 'gold'
      ? 'text-[color:var(--color-gold-light)] bg-[color:var(--color-bg-mid)]'
      : 'text-[color:var(--color-brand-magenta-light)] bg-[color:var(--color-bg-mid)]';

  return (
    <div
      className={cn(
        'group relative w-full overflow-hidden border-y border-white/5 py-3.5',
        colorClass,
        className
      )}
      style={{ ['--marquee-duration' as never]: `${duration}s` }}
      aria-label="Featured information"
    >
      <div
        className="marquee-track text-label-mono"
        style={{ animationDuration: `${duration}s` }}
      >
        {[0, 1].map((cycle) => (
          <Fragment key={cycle}>
            {items.map((item, i) => (
              <span
                key={`${cycle}-${i}`}
                className="inline-flex items-center gap-12 px-6 whitespace-nowrap"
                aria-hidden={cycle === 1 ? true : undefined}
              >
                <span>{item}</span>
                <span className="opacity-60" aria-hidden>
                  {separator}
                </span>
              </span>
            ))}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
