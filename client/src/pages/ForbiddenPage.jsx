import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { Card } from '../components';
import { useAuth } from '../context/useAuth';
import './StatePages.css';

/**
 * 403 Forbidden screen shown when a signed-in user visits a route outside their role.
 */
export function ForbiddenPage() {
  const { user, getLandingPath } = useAuth();
  const homePath = getLandingPath(user?.role);

  return (
    <AppShell>
      <section aria-labelledby="forbidden-title" className="state-page">
        <Card variant="paper" className="state-page__card">
          <p className="state-page__code">403 · Không có quyền truy cập</p>
          <h1 id="forbidden-title">Bạn không có quyền mở trang này</h1>
          <p className="state-page__desc">
            Tài khoản hiện tại không thuộc vai trò được phép truy cập khu vực này. Vui lòng quay về
            trang chính của vai trò bạn đang đăng nhập hoặc đăng xuất để đổi tài khoản.
          </p>
          <div className="state-page__actions">
            <Link to={homePath} className="state-page__action-link">
              Về trang chính của tôi
            </Link>
          </div>
        </Card>
      </section>
    </AppShell>
  );
}

export default ForbiddenPage;
