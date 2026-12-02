import { AppShell, Card } from '../../components';
import '../StatePages.css';

/**
 * G10 Admin bookings list placeholder page.
 */
export function AdminBookingsPage() {
  return (
    <AppShell>
      <section aria-labelledby="admin-bookings-title" className="state-page">
        <Card variant="paper" className="state-page__card">
          <h1 id="admin-bookings-title">Quản lý booking studio</h1>
          <p className="state-page__meta">Đang xây dựng – G10</p>
        </Card>
      </section>
    </AppShell>
  );
}

export default AdminBookingsPage;
