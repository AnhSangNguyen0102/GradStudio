import { AppShell, Card } from '../../components';
import '../StatePages.css';

/**
 * G7 Customer "Lịch chụp của tôi" placeholder page.
 */
export function MyBookingsPage() {
  return (
    <AppShell>
      <section aria-labelledby="my-bookings-title" className="state-page">
        <Card variant="paper" className="state-page__card">
          <h1 id="my-bookings-title">Lịch chụp của tôi</h1>
          <p className="state-page__meta">Đang xây dựng – G7</p>
        </Card>
      </section>
    </AppShell>
  );
}

export default MyBookingsPage;
