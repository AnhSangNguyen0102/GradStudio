import { useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from './Button';
import './AppShell.css';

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

function shortDisplayName(fullName) {
  if (!fullName) return '';
  const parts = fullName.trim().split(/\s+/);
  return parts[parts.length - 1];
}

export function AppShell({ children }) {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const detailsRef = useRef(null);

  const navItems = navItemsForRole(user?.role);

  function closeMobileMenu() {
    if (detailsRef.current) detailsRef.current.open = false;
  }

  async function handleSignOut() {
    closeMobileMenu();
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-container">
          <Link to="/" className="logo" aria-label="Trang chủ GradStudio">
            <span>GradStudio</span>
          </Link>

          <nav className="main-nav" aria-label="Điều hướng chính">
            {navItems.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`nav-link ${active ? 'active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="header-right">
            {isAuthenticated && user ? (
              <>
                <div className="user-profile" role="group" aria-label="Tài khoản đang đăng nhập">
                  <div className="avatar-circle" aria-hidden="true">
                    {shortDisplayName(user.name).slice(0, 1).toUpperCase()}
                  </div>
                  <span className="user-name">{shortDisplayName(user.name)}</span>
                </div>
                <Button variant="secondary" className="header-logout-btn" onClick={handleSignOut}>
                  Đăng xuất
                </Button>
              </>
            ) : (
              <Link to="/login" className="btn btn--primary header-login-btn">
                Đăng nhập
              </Link>
            )}

            <details ref={detailsRef} className="mobile-menu-details">
              <summary className="mobile-menu-summary" aria-label="Mở menu điều hướng">
                <span className="menu-icon" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>Menu</span>
              </summary>
              <nav className="mobile-dropdown-nav" aria-label="Menu di động">
                {navItems.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="mobile-nav-link"
                    aria-current={location.pathname === item.to ? 'page' : undefined}
                    onClick={closeMobileMenu}
                  >
                    {item.label}
                  </Link>
                ))}
                {isAuthenticated ? (
                  <button
                    type="button"
                    className="mobile-nav-link mobile-nav-link--action"
                    onClick={handleSignOut}
                  >
                    Đăng xuất
                  </button>
                ) : (
                  <Link to="/login" className="mobile-nav-link" onClick={closeMobileMenu}>
                    Đăng nhập
                  </Link>
                )}
              </nav>
            </details>
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="container">{children}</div>
      </main>

      <footer className="app-footer">
        <div className="container app-footer__inner">
          <span>© 2026 GradStudio. Tất cả quyền được bảo lưu.</span>
          <span>Studio ảnh tốt nghiệp &amp; chân dung</span>
        </div>
      </footer>
    </div>
  );
}

export default AppShell;
