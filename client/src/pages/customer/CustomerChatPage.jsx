import { AppShell, Card } from '../../components';
import '../StatePages.css';

/**
 * G3 + G6 Customer chat & proposal decision placeholder page.
 */
export function CustomerChatPage() {
  return (
    <AppShell>
      <section aria-labelledby="customer-chat-title" className="state-page">
        <Card variant="paper" className="state-page__card">
          <h1 id="customer-chat-title">Tư vấn &amp; đặt lịch chụp</h1>
          <p className="state-page__meta">Đang xây dựng – G3, G6</p>
        </Card>
      </section>
    </AppShell>
  );
}

export default CustomerChatPage;
