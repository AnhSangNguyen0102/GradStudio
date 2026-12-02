import { AppShell, Card } from '../../components';
import '../StatePages.css';

/**
 * G11 Superadmin accounts management placeholder page.
 */
export function SuperadminAccountsPage() {
  return (
    <AppShell>
      <section aria-labelledby="superadmin-accounts-title" className="state-page">
        <Card variant="paper" className="state-page__card">
          <h1 id="superadmin-accounts-title">Quản lý tài khoản quản trị</h1>
          <p className="state-page__meta">Đang xây dựng – G11</p>
        </Card>
      </section>
    </AppShell>
  );
}

export default SuperadminAccountsPage;
