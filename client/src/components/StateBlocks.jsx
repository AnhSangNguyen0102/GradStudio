import { Button } from './Button';
import './StateBlocks.css';

/**
 * Accessible loading state block using design tokens.
 * @param {{ label?: string, className?: string }} props
 */
export function Loading({ label = 'Đang tải dữ liệu…', className = '' }) {
  return (
    <div className={`state-block state-block--loading ${className}`.trim()} role="status">
      <span className="state-block__spinner" aria-hidden="true" />
      <p className="state-block__message">{label}</p>
    </div>
  );
}

/**
 * Accessible error state block with icon, Vietnamese message, and optional Retry button.
 * @param {{ title?: string, message?: string, onRetry?: () => void, retryLabel?: string, className?: string }} props
 */
export function ErrorState({
  title = 'Không thể tải dữ liệu',
  message = 'Đã có lỗi kết nối với máy chủ. Vui lòng thử lại.',
  onRetry,
  retryLabel = 'Thử lại',
  className = '',
}) {
  return (
    <div className={`state-block state-block--error ${className}`.trim()} role="alert">
      <div className="state-block__header">
        <svg
          className="state-block__icon"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <circle cx="10" cy="10" r="8.5" stroke="currentColor" strokeWidth="1.75" />
          <path d="M10 5.5V11" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <circle cx="10" cy="14" r="1.1" fill="currentColor" />
        </svg>
        <h2 className="state-block__title">{title}</h2>
      </div>
      <p className="state-block__message">{message}</p>
      {onRetry ? (
        <div className="state-block__actions">
          <Button variant="secondary" onClick={onRetry}>
            {retryLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Accessible empty state block when a list or query returns zero items.
 * @param {{ title?: string, message?: string, action?: React.ReactNode, className?: string }} props
 */
export function EmptyState({
  title = 'Chưa có dữ liệu',
  message = 'Hiện chưa có mục nào để hiển thị.',
  action = null,
  className = '',
}) {
  return (
    <div className={`state-block state-block--empty ${className}`.trim()}>
      <div className="state-block__header">
        <svg
          className="state-block__icon"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <rect
            x="3"
            y="4"
            width="14"
            height="12"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path d="M3 12H7L8.5 14H11.5L13 12H17" stroke="currentColor" strokeWidth="1.75" />
        </svg>
        <h2 className="state-block__title">{title}</h2>
      </div>
      <p className="state-block__message">{message}</p>
      {action ? <div className="state-block__actions">{action}</div> : null}
    </div>
  );
}
