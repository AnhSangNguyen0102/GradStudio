import { AppShell, Card } from '../../components';
import '../StatePages.css';

/**
 * G11 Superadmin system settings placeholder page.
 */
export function SuperadminSettingsPage() {
  return (
    <AppShell>
      <section aria-labelledby="superadmin-settings-title" className="state-page">
        <Card variant="paper" className="state-page__card">
          <h1 id="superadmin-settings-title">Cấu hình hệ thống studio</h1>
          <p className="state-page__meta">Đang xây dựng – G11</p>
        </Card>
      </section>
    </AppShell>
  );
}

export default SuperadminSettingsPage;
