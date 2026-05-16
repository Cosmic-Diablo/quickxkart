import { useEffect, useState } from 'react';
import { getLenis } from '@/lib/lenis';
import type Lenis from 'lenis';

/** Returns the Lenis singleton once it's ready, or null when reduced-motion. */
export function useLenis(): Lenis | null {
  const [lenis, setLenis] = useState<Lenis | null>(() => getLenis());

  useEffect(() => {
    if (lenis) return;
    const instance = getLenis();
    if (instance) setLenis(instance);
  }, [lenis]);

  return lenis;
}
