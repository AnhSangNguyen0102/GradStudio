import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { Card } from '../components';

export default function NotFoundPage() {
  useEffect(() => {
    document.title = 'Không tìm thấy trang – GradStudio';
  }, []);

  return (
    <AppShell>
      <section aria-labelledby="not-found-heading">
        <Card variant="paper" torn>
          <h1 id="not-found-heading" style={{ marginBottom: 'var(--space-12)' }}>
            Không tìm thấy trang
          </h1>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-24)' }}>
            Đường dẫn bạn mở không tồn tại trong hệ thống.
          </p>
          <Link to="/" className="btn btn--primary">
            Quay về trang chủ
          </Link>
        </Card>
      </section>
    </AppShell>
  );
}
