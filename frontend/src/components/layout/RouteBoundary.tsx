import { useLocation } from 'react-router-dom';
import { type ReactNode, useEffect } from 'react';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { getLenis } from '@/lib/lenis';

/**
 * Wraps routed content in an ErrorBoundary whose React identity is reset on
 * every navigation. If page A throws, navigating to page B remounts a fresh
 * boundary instead of carrying the error state forward.
 *
 * Place this around <Routes> (or per-route) so a thrown error in one page
 * never bricks navigation to another.
 */
export function RouteBoundary({ children }: { children: ReactNode }) {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    getLenis()?.scrollTo(0, { immediate: true });
  }, [location.pathname]);

  return <ErrorBoundary key={location.pathname}>{children}</ErrorBoundary>;
}
