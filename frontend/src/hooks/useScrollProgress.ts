import { useEffect, useState } from 'react';
import { getLenis } from '@/lib/lenis';

/** Page-level scroll progress (0..1). Lenis-aware. */
export function useScrollProgress(): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const lenis = getLenis();
    if (lenis) {
      const onScroll = ({ progress: p }: { progress: number }) => setProgress(p);
      lenis.on('scroll', onScroll);
      return () => lenis.off('scroll', onScroll);
    }

    // Native fallback for prefers-reduced-motion users.
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return progress;
}
