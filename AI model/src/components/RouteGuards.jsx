import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getHomePath } from '../utils/helpers';

/**
 * Only renders children when a user is logged in with the required role.
 * - Not logged in  -> /login
 * - Wrong role     -> the user's own dashboard
 */
export function ProtectedRoute({ role, children }) {
  const { currentUser } = useAuth();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (role && currentUser.role !== role) {
    return <Navigate to={getHomePath(currentUser.role)} replace />;
  }
  return children;
}

/** Pages like /login that logged-in users should not see. */
export function PublicRoute({ children }) {
  const { currentUser } = useAuth();
  if (currentUser) return <Navigate to={getHomePath(currentUser.role)} replace />;
  return children;
}

/** "/" sends users to the right place. */
export function RootRedirect() {
  const { currentUser } = useAuth();
  return <Navigate to={currentUser ? getHomePath(currentUser.role) : '/login'} replace />;
}
