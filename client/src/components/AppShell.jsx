import { useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import '../styles/pa2-scrapbook.css';
import '../styles/pa2-studio.css';
import './AppShell.css';

const PUBLIC_LINKS = [
  { href: '/#dich-vu', label: 'Dịch vụ' },
  { href: '/#quy-trinh', label: 'Quy trình' },
];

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

// Role caption shown after the name, as in the PA#2 studio header ("Thảo · Quản lý studio").
const ROLE_CAPTIONS = {
  admin: 'Quản lý studio',
  staff: 'Nhân viên studio',
  superadmin: 'Quản trị hệ thống',
};

function navClass({ isActive }) {
  return isActive ? 'nav-link active' : 'nav-link';
}

function mobileNavClass({ isActive }) {
  return isActive ? 'mobile-nav-link active' : 'mobile-nav-link';
}

/**
 * Shared layout shell ported from the PA#2 header/footer (pa2/index.html):
 * logo, horizontal nav (>= 768px), avatar + name, <details> menu on phones.
 * @param {{ children: React.ReactNode, fullBleed?: boolean, className?: string }} props
 *   fullBleed: the page draws its own full-width sections and containers (home page).
 */
export function AppShell({ children, fullBleed = false, className = '' }) {
  const { user, isAuthenticated, logout } = useAuth();
  const menuRef = useRef(null);

  const roleLinks = user ? ROLE_NAV_LINKS[user.role] || [] : [];
  const roleCaption = user ? ROLE_CAPTIONS[user.role] : undefined;
  const isStudioRole = Boolean(roleCaption);
  // Studio roles have their own landing pages; the catalogue sections are for customers and visitors.
  const sectionLinks = isStudioRole ? [] : PUBLIC_LINKS;
  const initial = user?.name ? user.name.trim().charAt(0).toUpperCase() : '';

  function closeMenu() {
    if (menuRef.current) menuRef.current.open = false;
  }

  async function handleLogout() {
    closeMenu();
    await logout();
  }

  return (
    <div className={`app-shell pa2 ${className}`.trim()}>
      <div className="page-torn-border" aria-hidden="true" />

      <header className="site-header">
        <div className="container header-container">
          <Link to="/" className="logo" aria-label="Trang chủ GradStudio">
            <span>GradStudio</span>
            {isStudioRole ? <span className="logo-badge">Studio</span> : null}
          </Link>

          <nav className="main-nav nav-desktop" aria-label="Điều hướng chính">
            {sectionLinks.map((item) => (
              <a key={item.href} href={item.href} className="nav-link">
                {item.label}
              </a>
            ))}
            {roleLinks.map((item) => (
              <NavLink key={item.to} to={item.to} className={navClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-right">
            {isAuthenticated ? (
              <>
                <div className="user-profile" role="group" aria-label="Tài khoản đang đăng nhập">
                  <div className="avatar-circle" aria-hidden="true">
                    {initial}
                  </div>
                  <span className="user-name">
                    {user.name}
                    {roleCaption ? ` · ${roleCaption}` : ''}
                  </span>
                </div>
                <button type="button" className="header-auth-btn" onClick={handleLogout}>
                  Đăng xuất
                </button>
              </>
            ) : (
              <Link to="/login" className="header-auth-btn">
                Đăng nhập
              </Link>
            )}

            {/* Phones (< 768px): same links in a no-JS <details> menu, as in PA#2 */}
            <details className="mobile-menu-details" ref={menuRef}>
              <summary className="mobile-menu-summary">
                <span className="menu-icon" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span className="menu-text">Menu</span>
              </summary>
              <nav className="mobile-dropdown-nav" aria-label="Menu di động">
                <Link to="/" className="mobile-nav-link" onClick={closeMenu}>
                  Trang chủ
                </Link>
                {sectionLinks.map((item) => (
                  <a key={item.href} href={item.href} className="mobile-nav-link">
                    {item.label}
                  </a>
                ))}
                {roleLinks.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={mobileNavClass}
                    onClick={closeMenu}
                  >
                    {item.label}
                  </NavLink>
                ))}
                {isAuthenticated ? (
                  <button type="button" className="mobile-nav-link" onClick={handleLogout}>
                    Đăng xuất
                  </button>
                ) : (
                  <Link to="/login" className="mobile-nav-link" onClick={closeMenu}>
                    Đăng nhập
                  </Link>
                )}
              </nav>
            </details>
          </div>
        </div>
      </header>

      <main className={fullBleed ? 'app-main app-main--full' : 'app-main'}>
        {fullBleed ? children : <div className="container">{children}</div>}
      </main>

      <footer className="site-footer">
        <div className="container footer-container">
          <p className="footer-logo">GradStudio</p>
          <p className="footer-copy">© GradStudio · TP. Hồ Chí Minh · Địa chỉ chỉ gửi khi đã cọc</p>
        </div>
      </footer>
    </div>
  );
}
