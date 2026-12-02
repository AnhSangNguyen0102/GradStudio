import { AppShell, Card } from '../../components';
import '../StatePages.css';

/**
 * G4 + G5 + G6 Admin conversation list, clash check, proposals & booking creation placeholder page.
 */
export function AdminChatPage() {
  return (
    <AppShell>
      <section aria-labelledby="admin-chat-title" className="state-page">
        <Card variant="paper" className="state-page__card">
          <h1 id="admin-chat-title">Tư vấn &amp; xếp lịch studio</h1>
          <p className="state-page__meta">Đang xây dựng – G4, G5, G6</p>
        </Card>
      </section>
    </AppShell>
  );
}

export default AdminChatPage;
