import { AppShell, Card } from '../../components';
import '../StatePages.css';

/**
 * G8 Staff assigned jobs list placeholder page.
 */
export function StaffJobsPage() {
  return (
    <AppShell>
      <section aria-labelledby="staff-jobs-title" className="state-page">
        <Card variant="paper" className="state-page__card">
          <h1 id="staff-jobs-title">Công việc được phân công</h1>
          <p className="state-page__meta">Đang xây dựng – G8</p>
        </Card>
      </section>
    </AppShell>
  );
}

export default StaffJobsPage;
