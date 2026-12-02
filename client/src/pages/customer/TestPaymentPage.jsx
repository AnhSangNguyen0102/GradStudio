import { useParams } from 'react-router-dom';
import { AppShell, Card } from '../../components';
import '../StatePages.css';

/**
 * G7 + G9 Internal test payment gateway placeholder page (/test-payment/:id).
 */
export function TestPaymentPage() {
  const { id } = useParams();

  return (
    <AppShell>
      <section aria-labelledby="test-payment-title" className="state-page">
        <Card variant="paper" className="state-page__card">
          <h1 id="test-payment-title">Cổng thanh toán thử nghiệm ({id})</h1>
          <p className="state-page__meta">Đang xây dựng – G7, G9</p>
        </Card>
      </section>
    </AppShell>
  );
}

export default TestPaymentPage;
