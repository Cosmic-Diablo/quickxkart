import { cn } from '@/lib/cn';

interface LogoProps {
  /** "full" = mark + wordmark + tagline, "compact" = mark + wordmark, "mark" = icon only. */
  variant?: 'full' | 'compact' | 'mark';
  className?: string;
  /** Accessible name. Defaults to "QuickXKart Home". */
  ariaLabel?: string;
  /** Override total width. Height auto-scales via aspect-ratio. */
  width?: number | string;
}

/**
 * QuickXKart brand mark + wordmark.
 *
 * The icon is a stylized cart riding a globe arc with a magenta speed-trail —
 * mirrors the company logo (blue + magenta gradient). Wordmark splits "QUICKX"
 * (navy) and "KART" (magenta) so the brand colour reads in both light and
 * dark contexts. Tagline appears on the `full` variant only.
 */
export function Logo({
  variant = 'compact',
  className,
  ariaLabel = 'QuickXKart Home',
  width,
}: LogoProps) {
  const showTagline = variant === 'full';
  const showWordmark = variant !== 'mark';

  return (
    <span
      role="img"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center gap-3 select-none',
        showTagline && 'flex-col items-start gap-1',
        className
      )}
      style={width !== undefined ? { width } : undefined}
    >
      <span className="inline-flex items-center gap-3">
        {/* Mark */}
        <svg
          viewBox="0 0 64 64"
          width={variant === 'mark' ? '100%' : 36}
          height={variant === 'mark' ? '100%' : 36}
          aria-hidden
          xmlns="http://www.w3.org/2000/svg"
          style={{ flexShrink: 0 }}
        >
          <defs>
            <linearGradient id="qxk-grad-cart" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FF2D87" />
              <stop offset="100%" stopColor="#D4006A" />
            </linearGradient>
            <linearGradient id="qxk-grad-globe" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1A2D8E" />
              <stop offset="100%" stopColor="#0B1D6E" />
            </linearGradient>
            <linearGradient id="qxk-grad-arrow" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#0B1D6E" />
              <stop offset="100%" stopColor="#3a52c8" />
            </linearGradient>
          </defs>

          {/* Globe ring */}
          <circle
            cx="32"
            cy="38"
            r="20"
            fill="none"
            stroke="url(#qxk-grad-globe)"
            strokeWidth="2.5"
          />
          <ellipse
            cx="32"
            cy="38"
            rx="20"
            ry="7"
            fill="none"
            stroke="url(#qxk-grad-globe)"
            strokeWidth="2"
            opacity="0.55"
          />

          {/* Speed trails */}
          <path d="M2 18h12" stroke="url(#qxk-grad-cart)" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M4 24h10" stroke="url(#qxk-grad-cart)" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          <path d="M6 30h8"  stroke="url(#qxk-grad-cart)" strokeWidth="1.6" strokeLinecap="round" opacity="0.45" />

          {/* Cart body */}
          <path
            d="M16 18 L46 18 L42 32 L22 32 Z"
            fill="url(#qxk-grad-cart)"
          />
          {/* Cart handle */}
          <path
            d="M14 14 L18 14 L22 22"
            fill="none"
            stroke="url(#qxk-grad-cart)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Wheels */}
          <circle cx="26" cy="40" r="3.5" fill="url(#qxk-grad-cart)" />
          <circle cx="40" cy="40" r="3.5" fill="url(#qxk-grad-cart)" />
          <circle cx="26" cy="40" r="1.4" fill="#05061A" />
          <circle cx="40" cy="40" r="1.4" fill="#05061A" />

          {/* Arrow swoosh — globe into the future */}
          <path
            d="M14 50 Q34 62 56 36 L52 38 M56 36 L54 41"
            fill="none"
            stroke="url(#qxk-grad-arrow)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Wordmark */}
        {showWordmark && (
          <span
            className="font-[family-name:var(--font-display)] leading-none tracking-[0.02em]"
            style={{ fontSize: variant === 'full' ? '28px' : '22px' }}
          >
            <span style={{ color: 'var(--color-brand-navy-light)' }}>QUICKX</span>
            <span style={{ color: 'var(--color-brand-magenta)' }}>KART</span>
          </span>
        )}
      </span>

      {showTagline && (
        <span
          className="text-label-mono"
          style={{ color: 'var(--color-text-muted)' }}
        >
          Premium Global Fashion &amp; Tech
          <span style={{ color: 'var(--color-brand-magenta)', margin: '0 6px' }}>|</span>
          Straight To Your Home
        </span>
      )}
    </span>
  );
}
