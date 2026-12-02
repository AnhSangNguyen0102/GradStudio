import { AppShell, Card } from '../../components';
import '../StatePages.css';

/**
 * G1 Studio Home & Catalog placeholder page.
 */
export function HomePage() {
  return (
    <AppShell>
      <section aria-labelledby="home-title" className="state-page">
        <Card variant="paper" className="state-page__card">
          <h1 id="home-title">GradStudio</h1>
          <p className="state-page__meta">Đang xây dựng – G1</p>
        </Card>
      </section>
    </AppShell>
  );
}

export default HomePage;
