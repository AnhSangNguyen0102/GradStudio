import { useParams } from 'react-router-dom';
import { AppShell, Card } from '../../components';
import '../StatePages.css';

/**
 * G10 Admin booking detail, reschedule, cancel & final delivery link placeholder page.
 */
export function AdminBookingDetailPage() {
  const { code } = useParams();

  return (
    <AppShell>
      <section aria-labelledby="admin-booking-detail-title" className="state-page">
        <Card variant="paper" className="state-page__card">
          <h1 id="admin-booking-detail-title">Chi tiết quản lý booking ({code})</h1>
          <p className="state-page__meta">Đang xây dựng – G10</p>
        </Card>
      </section>
    </AppShell>
  );
}

export default AdminBookingDetailPage;
