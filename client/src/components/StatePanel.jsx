import Button from './Button';
import './StatePanel.css';

export function LoadingState({ message = 'Đang tải dữ liệu từ hệ thống…' }) {
  return (
    <div className="state-panel state-panel--loading" role="status" aria-live="polite">
      <div className="state-panel__head">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="36 18"
          />
        </svg>
        <span>Đang tải…</span>
      </div>
      <p className="state-panel__text">{message}</p>
    </div>
  );
}

export function EmptyState({ title = 'Chưa có dữ liệu', message, action = null }) {
  return (
    <div className="state-panel state-panel--empty" role="status">
      <div className="state-panel__head">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="5" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="2" />
          <path d="M8 10H16M8 14H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span>{title}</span>
      </div>
      {message && <p className="state-panel__text">{message}</p>}
      {action}
    </div>
  );
}

export function ErrorState({
  title = 'Không thể tải dữ liệu',
  message = 'Đã xảy ra sự cố kết nối. Vui lòng thử lại.',
  onRetry,
  retrying = false,
  action = null,
}) {
  return (
    <div className="state-panel state-panel--error" role="alert">
      <div className="state-panel__head">
        <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8 4.5V8.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="8" cy="11.5" r="1" fill="currentColor" />
        </svg>
        <span>{title}</span>
      </div>
      <p className="state-panel__text">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} disabled={retrying}>
          {retrying ? 'Đang thử lại…' : 'Thử lại (Retry)'}
        </Button>
      )}
      {action}
    </div>
  );
}

export function BannerNotice({ variant = 'warning', title, message, onDismiss }) {
  return (
    <div
      className={`state-panel state-panel--${variant}`}
      role={variant === 'error' ? 'alert' : 'status'}
    >
      <div className="state-panel__head">
        <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          {variant === 'success' ? (
            <path
              d="M3.5 8.5L6.5 11.5L12.5 4.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <>
              <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.8" />
              <path d="M8 4.5V8.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="8" cy="11.5" r="1" fill="currentColor" />
            </>
          )}
        </svg>
        <span>{title}</span>
      </div>
      {message && <p className="state-panel__text">{message}</p>}
      {onDismiss && (
        <Button variant="ghost" onClick={onDismiss}>
          Đóng thông báo
        </Button>
      )}
    </div>
  );
}
