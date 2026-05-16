import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

/**
 * Route guard — renders child routes only if the authenticated user
 * has the ADMIN role. Otherwise redirects to /403.
 *
 * Expects to be nested inside a RequireAuth guard (T18), so the user
 * is guaranteed to exist before this guard evaluates.
 */
export default function RequireAdmin() {
  const user = useAuthStore((s) => s.user);

  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
