import { Link } from 'react-router-dom';
import { AppShell, Card } from '../components';
import './StatePages.css';

/**
 * 404 Not Found screen for unmatched routes.
 */
export function NotFoundPage() {
  return (
    <AppShell>
      <section aria-labelledby="not-found-title" className="state-page">
        <Card variant="paper" className="state-page__card">
          <p className="state-page__code">404 · Không tìm thấy trang</p>
          <h1 id="not-found-title">Trang bạn tìm không tồn tại</h1>
          <p className="state-page__desc">
            Đường dẫn không đúng hoặc nội dung đã được chuyển sang địa chỉ khác.
          </p>
          <div className="state-page__actions">
            <Link to="/" className="state-page__action-link">
              Quay về trang chủ
            </Link>
          </div>
        </Card>
      </section>
    </AppShell>
  );
}

export default NotFoundPage;
