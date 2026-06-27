import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';
import { roleLanding } from './roleLanding';

/* Defence-in-depth route guard.
   - Anonymous user → /login?next=<path>
   - Authed user without permission → silent bounce to their landing
     (NEVER a 403 page, NEVER a flash of forbidden content).
   - Forced password change → /change-password until completed. */
export default function ProtectedRoute({ allowedRoles, requirePasswordChange = true, children }) {
  const { isAuthenticated, role, isLoading, mustChangePassword } = useAuth();
  const location = useLocation();

  if (isLoading) return <LoadingSpinner text="" />;

  if (!isAuthenticated) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  if (requirePasswordChange && mustChangePassword && location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to={roleLanding(role)} replace />;
  }

  return children;
}
