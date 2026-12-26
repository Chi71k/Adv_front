// Route guard, used as a parent route: child pages are rendered only if the check passes.
//   <ProtectedRoute />                      - any signed-in user
//   <ProtectedRoute permission="..." />     - only roles that have this permission
// The guard runs BEFORE the lazy page is loaded, so its code is not even downloaded.
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { selectCan, selectIsAuthenticated } from '@/features/auth';
import { ForbiddenPage } from './pages/ForbiddenPage';

export function ProtectedRoute({ permission }) {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAllowed = useSelector((state) => !permission || selectCan(state, permission));
  const location = useLocation();

  // Not signed in -> login page; it will return the user to `from` afterwards.
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
  // Signed in, but the role is not enough -> 403 page (signing in again would not help).
  if (!isAllowed) return <ForbiddenPage />;
  return <Outlet />;
}

ProtectedRoute.propTypes = { permission: PropTypes.string };
