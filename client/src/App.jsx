import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components';
import { AuthProvider } from './context/AuthContext';
import NotFoundPage from './pages/NotFoundPage';
import Styleguide from './pages/Styleguide';
import AdminBookingDetailPage from './pages/admin/AdminBookingDetailPage';
import AdminBookingsPage from './pages/admin/AdminBookingsPage';
import AdminChatPage from './pages/admin/AdminChatPage';
import BookingGalleryPage from './pages/customer/BookingGalleryPage';
import CustomerBookingDetailPage from './pages/customer/CustomerBookingDetailPage';
import CustomerChatPage from './pages/customer/CustomerChatPage';
import MyBookingsPage from './pages/customer/MyBookingsPage';
import PaymentReturnPage from './pages/customer/PaymentReturnPage';
import TestPaymentPage from './pages/customer/TestPaymentPage';
import HomePage from './pages/public/HomePage';
import LoginPage from './pages/public/LoginPage';
import PackageDetailPage from './pages/public/PackageDetailPage';
import StaffJobDetailPage from './pages/staff/StaffJobDetailPage';
import StaffJobsPage from './pages/staff/StaffJobsPage';
import SuperadminAccountsPage from './pages/superadmin/SuperadminAccountsPage';
import SuperadminSettingsPage from './pages/superadmin/SuperadminSettingsPage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public (G1, G2, Styleguide) */}
          <Route path="/" element={<HomePage />} />
          <Route path="/packages/:id" element={<PackageDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/styleguide" element={<Styleguide />} />

          {/* Customer (G3, G6, G7, G9) */}
          <Route
            path="/chat"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <CustomerChatPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lich-chup-cua-toi"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <MyBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lich-chup-cua-toi/:code"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <CustomerBookingDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings/:code/gallery"
            element={
              <ProtectedRoute allowedRoles={['customer', 'staff', 'admin']}>
                <BookingGalleryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/thanh-toan/ket-qua"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <PaymentReturnPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/test-payment/:id"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <TestPaymentPage />
              </ProtectedRoute>
            }
          />

          {/* Admin (G4, G5, G6, G10) */}
          <Route
            path="/admin/tu-van"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminChatPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/bookings/:code"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminBookingDetailPage />
              </ProtectedRoute>
            }
          />

          {/* Staff (G8) */}
          <Route
            path="/staff/jobs"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <StaffJobsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/jobs/:jobId"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <StaffJobDetailPage />
              </ProtectedRoute>
            }
          />

          {/* Superadmin (G11) */}
          <Route
            path="/superadmin/accounts"
            element={
              <ProtectedRoute allowedRoles={['superadmin']}>
                <SuperadminAccountsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/superadmin/settings"
            element={
              <ProtectedRoute allowedRoles={['superadmin']}>
                <SuperadminSettingsPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
