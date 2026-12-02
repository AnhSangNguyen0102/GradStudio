import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from './Button';
import './AppShell.css';

const ROLE_LABELS = {
  customer: 'Khách hàng',
  staff: 'Nhân viên',
  admin: 'Quản lý',
  superadmin: 'Superadmin',
};

function navItemsForRole(role) {
  if (role === 'customer') {
    return [
      { to: '/', label: 'Trang chủ' },
      { to: '/lich-chup-cua-toi', label: 'Lịch chụp của tôi' },
    ];
  }
  if (role === 'staff') {
    return [
      { to: '/', label: 'Trang chủ' },
      { to: '/nhan-vien', label: 'Công việc của tôi' },
    ];
  }
  if (role === 'admin') {
    return [
      { to: '/', label: 'Trang chủ' },
      { to: '/nhan-vien', label: 'Công việc studio' },
    ];
  }
  return [{ to: '/', label: 'Trang chủ' }];
}

export function AppShell({ children }) {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = navItemsForRole(user?.role);

  async function handleSignOut() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="container app-header__inner">
          <Link to="/" className="app-brand">
            GradStudio
          </Link>

          <nav className="app-nav" aria-label="Điều hướng chính">
            {navItems.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`app-nav__link ${active ? 'app-nav__link--active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="app-account">
            {isAuthenticated && user ? (
              <>
                <div className="app-account__badge" aria-label="Tài khoản đang đăng nhập">
                  <span className="app-account__avatar" aria-hidden="true">
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="app-account__name">
                    {user.name} · {ROLE_LABELS[user.role] || user.role}
                  </span>
                </div>
                <Button variant="secondary" onClick={handleSignOut}>
                  Đăng xuất
                </Button>
              </>
            ) : (
              <Link to="/login" className="btn btn--primary">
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
          <span>GradStudio — Studio ảnh tốt nghiệp &amp; chân dung</span>
          <span>Mọi dữ liệu hiển thị được tải trực tiếp từ API.</span>
        </div>
      </footer>
    </div>
  );
}

export default AppShell;
