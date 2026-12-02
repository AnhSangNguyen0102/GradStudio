import { useParams } from 'react-router-dom';
import { AppShell, Card } from '../../components';
import '../StatePages.css';

/**
 * G8 Staff job detail, status update & preview upload placeholder page.
 */
export function StaffJobDetailPage() {
  const { jobId } = useParams();

  return (
    <AppShell>
      <section aria-labelledby="staff-job-detail-title" className="state-page">
        <Card variant="paper" className="state-page__card">
          <h1 id="staff-job-detail-title">Chi tiết công việc ({jobId})</h1>
          <p className="state-page__meta">Đang xây dựng – G8</p>
        </Card>
      </section>
    </AppShell>
  );
}

export default StaffJobDetailPage;
