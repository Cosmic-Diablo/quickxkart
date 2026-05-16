import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { gsap } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/lenis';
import { Logo } from './Logo';

interface PageTransitionProps {
  children: ReactNode;
}

const contentVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number], delay: 0.2 },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.25 },
  },
};

/**
 * PageTransition — magenta curtain page swap (PRD §8.5).
 *
 * On route change:
 *   1. Curtain slides up from the bottom (y: 100% → 0%, 400ms)
 *   2. Brief hold (~150ms) so the brand mark reads
 *   3. Curtain slides off the top (y: 0% → -100%, 400ms)
 *   4. New content fades in beneath it (opacity 0→1, 400ms, delayed 200ms)
 *
 * Implementation: A separate curtain element is animated imperatively with
 * GSAP each time `location.pathname` changes. Content uses Framer Motion
 * AnimatePresence with `mode="wait"` so the outgoing tree fully unmounts
 * before the incoming one mounts.
 */
export function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation();
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const isFirstRenderRef = useRef(true);

  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return; // No curtain on initial mount.
    }
    if (prefersReducedMotion()) return;

    const el = curtainRef.current;
    if (!el) return;

    // Reset position below viewport.
    gsap.set(el, { yPercent: 100, display: 'flex' });

    const tl = gsap.timeline({
      onComplete: () => {
        if (el) gsap.set(el, { display: 'none' });
      },
    });

    tl.to(el, {
      yPercent: 0,
      duration: 0.4,
      ease: 'power3.inOut',
    })
      .to(
        el.querySelector('[data-curtain-mark]'),
        { opacity: 1, scale: 1, duration: 0.25, ease: 'power2.out' },
        '<0.05'
      )
      .addLabel('hold', '+=0.1')
      .to(
        el,
        { yPercent: -100, duration: 0.4, ease: 'power3.inOut' },
        'hold'
      )
      .to(
        el.querySelector('[data-curtain-mark]'),
        { opacity: 0, duration: 0.2 },
        'hold+=0.05'
      );

    return () => {
      tl.kill();
    };
  }, [location.pathname]);

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={location.pathname}
          variants={contentVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="min-h-[60vh]"
        >
          {children}
        </motion.div>
      </AnimatePresence>

      {/* Curtain — fixed, full-bleed, above content but below cursor. */}
      <div
        ref={curtainRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[1500] flex items-center justify-center"
        style={{
          background:
            'linear-gradient(180deg, var(--color-brand-magenta) 0%, var(--color-brand-navy) 100%)',
          display: 'none',
          transform: 'translateY(100%)',
        }}
      >
        <div
          data-curtain-mark
          style={{
            opacity: 0,
            transform: 'scale(0.9)',
          }}
        >
          <Logo variant="compact" />
        </div>
      </div>
    </>
  );
}
