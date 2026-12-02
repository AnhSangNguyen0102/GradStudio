import { useParams } from 'react-router-dom';
import { AppShell, Card } from '../../components';
import '../StatePages.css';

/**
 * G9 Customer booking gallery, photo selection, remainder payment & Nhận ảnh placeholder page.
 */
export function BookingGalleryPage() {
  const { code } = useParams();

  return (
    <AppShell>
      <section aria-labelledby="booking-gallery-title" className="state-page">
        <Card variant="paper" className="state-page__card">
          <h1 id="booking-gallery-title">Thư viện ảnh chọn lọc ({code})</h1>
          <p className="state-page__meta">Đang xây dựng – G9</p>
        </Card>
      </section>
    </AppShell>
  );
}

export default BookingGalleryPage;
