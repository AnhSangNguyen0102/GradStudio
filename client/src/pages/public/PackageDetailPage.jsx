import { useParams } from 'react-router-dom';
import { AppShell, Card } from '../../components';
import '../StatePages.css';

/**
 * G1 Package detail placeholder page.
 */
export function PackageDetailPage() {
  const { id } = useParams();

  return (
    <AppShell>
      <section aria-labelledby="package-detail-title" className="state-page">
        <Card variant="paper" className="state-page__card">
          <h1 id="package-detail-title">Chi tiết gói chụp ({id})</h1>
          <p className="state-page__meta">Đang xây dựng – G1</p>
        </Card>
      </section>
    </AppShell>
  );
}

export default PackageDetailPage;
