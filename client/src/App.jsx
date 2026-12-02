import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppShell } from './components/AppShell';
import { ProtectedRoute } from './components/ProtectedRoute';
import Styleguide from './pages/Styleguide';
import LoginPage from './pages/LoginPage';
import MyBookingsPage from './pages/MyBookingsPage';
import TestPaymentPage from './pages/TestPaymentPage';
import StaffJobsPage from './pages/StaffJobsPage';
import BookingGalleryPage from './pages/BookingGalleryPage';
import NotFoundPage from './pages/NotFoundPage';
import { Card, Badge } from './components';
import { roleHomePath } from './lib/api';
import './App.css';

function Home() {
  const { isAuthenticated, user } = useAuth();

  return (
    <AppShell>
      <section aria-labelledby="home-heading" style={{ maxWidth: '840px', margin: '0 auto' }}>
        <Badge variant="highlight" style={{ marginBottom: 'var(--space-16)' }}>
          GradStudio · React SPA
        </Badge>
        <h1 id="home-heading" style={{ marginBottom: 'var(--space-16)' }}>
          GradStudio – Khoảnh khắc thanh xuân
        </h1>
        <p
          style={{
            fontSize: '1.125rem',
            color: 'var(--color-text-muted)',
            marginBottom: 'var(--space-24)',
            lineHeight: 1.6,
          }}
        >
          Chụp ảnh kỷ yếu, tốt nghiệp và chân dung CV theo phong cách scrapbook / film-journal.
        </p>

        <div
          style={{
            display: 'flex',
            gap: 'var(--space-16)',
            flexWrap: 'wrap',
            marginBottom: 'var(--space-32)',
          }}
        >
          {isAuthenticated && user ? (
            <Link to={roleHomePath(user.role)} className="btn btn--primary">
              Mở trang làm việc của tôi
            </Link>
          ) : (
            <Link to="/login" className="btn btn--primary">
              Đăng nhập tài khoản
            </Link>
          )}
          <Link to="/styleguide" className="btn btn--secondary">
            Mở trang Styleguide
          </Link>
        </div>

        <Card variant="paper" torn>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 'var(--space-8)' }}>
            Lối tắt kiểm tra giao diện (Styleguide)
          </h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: 0 }}>
            Trang <code>/styleguide</code> hiển thị toàn bộ bảng màu kèm mã hex, tỉ lệ tương phản
            WCAG, 3 kiểu khu vực, các biến thể của Button, Field và StatusBadge theo quy chuẩn
            CLAUDE.md.
          </p>
        </Card>
      </section>
    </AppShell>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/styleguide" element={<Styleguide />} />
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/lich-chup-cua-toi"
            element={
              <ProtectedRoute roles={['customer']}>
                <MyBookingsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/test-payment/:paymentId"
            element={
              <ProtectedRoute roles={['customer']}>
                <TestPaymentPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/nhan-vien"
            element={
              <ProtectedRoute roles={['staff', 'admin']}>
                <StaffJobsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/bookings/:bookingId/gallery"
            element={
              <ProtectedRoute roles={['customer', 'staff', 'admin']}>
                <BookingGalleryPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
