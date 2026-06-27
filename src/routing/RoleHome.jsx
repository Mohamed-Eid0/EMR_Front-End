import { Navigate } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
import { roleLanding } from './roleLanding';

/* Catch-all for "/" and unknown URLs. Authed → role landing.
   Anonymous → /login. Never renders a 404 page for authed users. */
export default function RoleHome() {
  const { isAuthenticated, role, isLoading } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={roleLanding(role)} replace />;
}
