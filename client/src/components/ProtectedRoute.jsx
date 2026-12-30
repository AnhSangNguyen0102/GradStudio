import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { AppShell } from './AppShell';
import { Loading } from './StateBlocks';
import { ForbiddenPage } from '../pages/ForbiddenPage';

/**
 * Guard a route by authentication and optional role allow-list.
 * Redirects unauthenticated visitors to /login with the original URL in location state,
 * and shows ForbiddenPage (403) when the signed-in user has a different role.
 * @param {{ allowedRoles?: string[], children: React.ReactNode }} props
 */
export function ProtectedRoute({ allowedRoles, children }) {
  const { user, isAuthenticated, isLoading, authMessage } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <AppShell>
        <h1 className="visually-hidden">Đang mở trang</h1>
        <Loading label="Đang kiểm tra phiên đăng nhập…" />
      </AppShell>
    );
  }

  if (!isAuthenticated) {
    const from = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to="/login" replace state={{ from, authMessage: authMessage || undefined }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <ForbiddenPage />;
  }

  return children;
}
