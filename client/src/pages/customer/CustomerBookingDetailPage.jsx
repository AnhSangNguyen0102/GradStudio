import { useParams } from 'react-router-dom';
import { AppShell, Card } from '../../components';
import '../StatePages.css';

/**
 * G7 Customer booking detail placeholder page.
 */
export function CustomerBookingDetailPage() {
  const { code } = useParams();

  return (
    <AppShell>
      <section aria-labelledby="customer-booking-detail-title" className="state-page">
        <Card variant="paper" className="state-page__card">
          <h1 id="customer-booking-detail-title">Chi tiết lịch chụp ({code})</h1>
          <p className="state-page__meta">Đang xây dựng – G7</p>
        </Card>
      </section>
    </AppShell>
  );
}

export default CustomerBookingDetailPage;
