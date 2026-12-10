import { useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import '../styles/pa2-scrapbook.css';
import '../styles/pa2-studio.css';
import './AppShell.css';

const SECTION_LINKS = [
  { href: '/#dich-vu', label: 'Gói chụp' },
  { href: '/#quy-trinh', label: 'Quy trình' },
  { href: '/#thu-vien', label: 'Thư viện ảnh' },
  { href: '/#danh-gia', label: 'Đánh giá' },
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
 * @param {{ children: React.ReactNode, home?: boolean }} props
 *   home: the home page (S25 mock-ups). It draws its own full-width sections, its header shows
 *   the four section links and "Đặt lịch ngay", and the avatar opens the account menu.
 */
export function AppShell({ children, home = false }) {
  const { user, isAuthenticated, logout } = useAuth();
  const menuRef = useRef(null);

  const roleLinks = user ? ROLE_NAV_LINKS[user.role] || [] : [];
  const roleCaption = user ? ROLE_CAPTIONS[user.role] : undefined;
  const isStudioRole = Boolean(roleCaption);
  // Studio roles have their own landing pages; away from home the catalogue sections are for
  // customers and visitors, and a customer's own links leave room for two of them.
  let sectionLinks = SECTION_LINKS;
  if (!home && user) sectionLinks = isStudioRole ? [] : SECTION_LINKS.slice(0, 2);
  // Chat is for customers (visitors sign in first); studio roles go to their own work instead.
  const homeAction = isStudioRole ? roleLinks[0] : { to: '/chat', label: 'Đặt lịch ngay' };
  const initial = user?.name ? user.name.trim().charAt(0).toUpperCase() : '';

  function closeMenu() {
    if (menuRef.current) menuRef.current.open = false;
  }

  async function handleLogout() {
    closeMenu();
    await logout();
  }

  return (
    <div className={home ? 'app-shell pa2 app-shell--home' : 'app-shell pa2'}>
      <div className="page-torn-border" aria-hidden="true" />

      <header className="site-header">
        <div className="container header-container">
          <Link to="/" className="logo" aria-label="Trang chủ GradStudio">
            <span>GradStudio</span>
            {home || isStudioRole ? <span className="logo-badge">Studio</span> : null}
          </Link>

          <nav className="main-nav nav-desktop" aria-label="Điều hướng chính">
            {sectionLinks.map((item) => (
              <a key={item.href} href={item.href} className="nav-link">
                {item.label}
              </a>
            ))}
            {home
              ? null
              : roleLinks.map((item) => (
                  <NavLink key={item.to} to={item.to} className={navClass}>
                    {item.label}
                  </NavLink>
                ))}
          </nav>

          <div className="header-right">
            {home && homeAction ? (
              <Link to={homeAction.to} className="header-cta">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
                <span>{homeAction.label}</span>
              </Link>
            ) : null}

            {isAuthenticated && home ? (
              <details className="account-menu">
                <summary aria-label={`Tài khoản của ${user.name}`}>
                  <span className="avatar-circle" aria-hidden="true">
                    {initial}
                  </span>
                </summary>
                <div className="account-menu__panel">
                  <p className="account-menu__name">
                    {user.name}
                    {roleCaption ? ` · ${roleCaption}` : ''}
                  </p>
                  {roleLinks.map((item) => (
                    <Link key={item.to} to={item.to} className="mobile-nav-link">
                      {item.label}
                    </Link>
                  ))}
                  <button type="button" className="mobile-nav-link" onClick={handleLogout}>
                    Đăng xuất
                  </button>
                </div>
              </details>
            ) : isAuthenticated ? (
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
                  <a
                    key={item.href}
                    href={item.href}
                    className="mobile-nav-link"
                    onClick={closeMenu}
                  >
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

      <main className={home ? 'app-main app-main--full' : 'app-main'}>
        {home ? children : <div className="container">{children}</div>}
      </main>

      <footer className="site-footer">
        <div className="container footer-container">
          <p className="footer-logo">
            GradStudio <span className="logo-badge">Studio</span>
          </p>
          <p className="footer-copy">
            Khu vực trung tâm TP. Hồ Chí Minh (địa chỉ chi tiết chỉ gửi khi đã cọc)
          </p>
          <p className="footer-copy footer-copy--end">© GradStudio</p>
        </div>
      </footer>
    </div>
  );
}
