import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { Button } from './Button';
import './AppShell.css';

const ROLE_NAV_LINKS = {
  customer: [
    { to: '/lich-chup-cua-toi', label: 'Lịch chụp của tôi' },
    { to: '/chat', label: 'Tư vấn & Đặt lịch' },
  ],
  admin: [
    { to: '/admin/tu-van', label: 'Hội thoại & Xếp lịch' },
    { to: '/admin/bookings', label: 'Quản lý booking' },
  ],
  staff: [{ to: '/staff/jobs', label: 'Công việc của tôi' }],
  superadmin: [
    { to: '/superadmin/accounts', label: 'Tài khoản quản trị' },
    { to: '/superadmin/settings', label: 'Cấu hình hệ thống' },
  ],
};

/**
 * Shared layout shell with landmark header, role-aware navigation, main region, and footer.
 * @param {{ children: React.ReactNode }} props
 */
export function AppShell({ children }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const roleLinks = user ? ROLE_NAV_LINKS[user.role] || [] : [];

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="container app-header__inner">
          <Link to="/" className="app-header__brand">
            GradStudio
          </Link>

          <nav aria-label="Điều hướng chính" className="app-header__nav">
            <Link to="/" className="app-header__link">
              Trang chủ
            </Link>
            {roleLinks.map((item) => (
              <Link key={item.to} to={item.to} className="app-header__link">
                {item.label}
              </Link>
            ))}
            <Link to="/styleguide" className="app-header__link">
              Styleguide
            </Link>
          </nav>

          <div className="app-header__auth">
            {isAuthenticated ? (
              <>
                <span className="app-header__user">{user.name}</span>
                <Button variant="secondary" onClick={handleLogout}>
                  Đăng xuất
                </Button>
              </>
            ) : (
              <Link to="/login" className="app-header__login-link">
                Đăng nhập
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="container">{children}</div>
      </main>

      <footer className="app-footer">
        <div className="container app-footer__inner">
          <span>GradStudio · Studio ảnh tốt nghiệp &amp; chân dung</span>
        </div>
      </footer>
    </div>
  );
}
