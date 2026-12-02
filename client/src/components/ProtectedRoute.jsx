import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { roleHomePath } from '../lib/api';
import { AppShell } from './AppShell';
import { LoadingState } from './StatePanel';

export function ProtectedRoute({ roles, children }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <AppShell>
        <h1 style={{ marginBottom: 'var(--space-16)' }}>Đang xác thực tài khoản</h1>
        <LoadingState message="Đang xác thực phiên đăng nhập…" />
      </AppShell>
    );
  }

  if (!isAuthenticated || !user) {
    const next = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <AppShell>
        <section aria-labelledby="forbidden-heading" className="card card--paper">
          <h1 id="forbidden-heading" style={{ marginBottom: 'var(--space-12)' }}>
            Không có quyền truy cập
          </h1>
          <p style={{ marginBottom: 'var(--space-16)' }}>
            Tài khoản hiện tại không phù hợp với màn hình này. Vui lòng quay lại trang chính của vai
            trò hoặc đăng xuất để đổi tài khoản.
          </p>
          <Link to={roleHomePath(user.role)} className="btn btn--primary">
            Về trang chính của tôi
          </Link>
        </section>
      </AppShell>
    );
  }

  return children;
}

export default ProtectedRoute;
