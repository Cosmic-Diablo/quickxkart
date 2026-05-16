import { useEffect, useRef } from 'react';

/**
 * Mouse position via ref — does NOT trigger React re-renders.
 * Consumers read `ref.current` from a RAF/GSAP loop. Avoids the typical
 * mouse-driven render thrash that destroys 3D performance.
 */
export function useMousePositionRef() {
  const ref = useRef({ x: 0, y: 0, normalizedX: 0.5, normalizedY: 0.5 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onMove = (e: MouseEvent) => {
      ref.current.x = e.clientX;
      ref.current.y = e.clientY;
      ref.current.normalizedX = e.clientX / window.innerWidth;
      ref.current.normalizedY = e.clientY / window.innerHeight;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return ref;
}
