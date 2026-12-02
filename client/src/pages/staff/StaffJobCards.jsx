import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BannerNotice, EmptyState } from '../../components/StatePanel';
import { Button, Card, Field, StatusBadge } from '../../components';
import { apiRequest, formatDateVi, JOB_STATUS_META } from '../../lib/api';

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

function JobUpdateForm({ job, onUpdated, showDetailLink = false }) {
  const [status, setStatus] = useState(job.status);
  const [notes, setNotes] = useState(job.notes || '');
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectId = `job-status-${job.id}`;
  const selectErrId = `job-status-err-${job.id}`;

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg('');
    setSavedMsg('');
    const errs = {};
    if (!['PENDING', 'IN_PROGRESS', 'DONE'].includes(status)) {
      errs.status = 'Trạng thái công việc không hợp lệ';
    }
    if (notes.trim().length > 500) {
      errs.notes = 'Ghi chú tối đa 500 ký tự';
    }
    if (Object.keys(errs).length) {
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await apiRequest(`/api/jobs/${encodeURIComponent(job.id)}`, {
        method: 'PATCH',
        body: { status, notes: notes.trim() },
      });
      if (res?.job) onUpdated(res.job);
      setSavedMsg('Đã cập nhật tiến độ công việc.');
    } catch (err) {
      setFieldErrors(err?.fields || {});
      setErrorMsg(err?.message || 'Không thể cập nhật công việc.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="job-form" onSubmit={handleSubmit} noValidate>
      <div className={`field ${fieldErrors.status ? 'field--error' : ''}`}>
        <label htmlFor={selectId} className="field__label">
          Trạng thái công việc
        </label>
        <select
          id={selectId}
          className="field__input"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-invalid={Boolean(fieldErrors.status)}
          aria-describedby={fieldErrors.status ? selectErrId : undefined}
        >
          <option value="PENDING">Chờ thực hiện</option>
          <option value="IN_PROGRESS">Đang thực hiện</option>
          <option value="DONE">Đã xong</option>
        </select>
        {fieldErrors.status && (
          <div id={selectErrId} className="field__error" role="alert">
            <span>{fieldErrors.status}</span>
          </div>
        )}
      </div>

      <Field
        id={`job-notes-${job.id}`}
        label="Ghi chú tiến độ"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        error={fieldErrors.notes}
        hint="Tối đa 500 ký tự"
      />

      {errorMsg && <BannerNotice variant="error" title="Chưa cập nhật được" message={errorMsg} />}
      {savedMsg && <BannerNotice variant="success" title="Thành công" message={savedMsg} />}

      <div className="job-form__actions">
        <Button type="submit" variant="primary" disabled={submitting}>
          {submitting ? 'Đang lưu…' : 'Cập nhật trạng thái'}
        </Button>
        <Link
          to={`/bookings/${encodeURIComponent(job.bookingId)}/gallery`}
          className="btn btn--secondary"
        >
          Mở gallery {job.bookingId}
        </Link>
        {showDetailLink && (
          <Link to={`/staff/jobs/${encodeURIComponent(job.id)}`} className="btn btn--secondary">
            Chi tiết việc
          </Link>
        )}
      </div>
    </form>
  );
}

/**
 * Shared staff job card reused by StaffJobsPage and StaffJobDetailPage.
 */
export function StaffJobCard({ job, onUpdated, showDetailLink = false }) {
  const meta = JOB_STATUS_META[job.status] || {
    label: job.status,
    theme: 'warning',
  };

  return (
    <Card variant="paper" as="article" aria-labelledby={`jb-${job.id}`}>
      <div className="job-card__header">
        <div>
          <span className="booking-card__code">
            {job.bookingId} · {job.packageName}
          </span>
          <h3 id={`jb-${job.id}`}>{job.title}</h3>
        </div>
        <div className="booking-card__badges">
          <StatusBadge status={job.bookingStatus} />
          <span className={`status-chip status-chip--${meta.theme}`}>{meta.label}</span>
        </div>
      </div>

      <div className="job-card__details">
        <div>
          <div className="meta-item__label">Khi nào</div>
          <div className="meta-item__value">
            {formatDateVi(job.date)} · {job.startTime}–{job.endTime}
          </div>
        </div>
        <div>
          <div className="meta-item__label">Ở đâu</div>
          <div className="meta-item__value">{job.location}</div>
        </div>
        <div>
          <div className="meta-item__label">Khách hàng</div>
          <div className="meta-item__value">{job.customerName}</div>
        </div>
        <div>
          <div className="meta-item__label">Ảnh preview / đã chọn</div>
          <div className="meta-item__value">
            {job.previewPhotoCount ?? 0} preview · {job.selectedPhotoCount ?? 0} đã chọn
          </div>
        </div>
      </div>

      <JobUpdateForm job={job} onUpdated={onUpdated} showDetailLink={showDetailLink} />
    </Card>
  );
}

/**
 * Shared preview photo upload card reused by StaffJobsPage and StaffJobDetailPage.
 */
export function PreviewUploadCard({
  bookingIds = [],
  selectedBookingId = '',
  onSelectBookingId,
  fixedBookingId = '',
  onUploaded,
}) {
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploadFieldErrors, setUploadFieldErrors] = useState({});
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const targetBookingId = fixedBookingId || selectedBookingId;

  function validateUpload() {
    const errs = {};
    if (!targetBookingId) {
      errs.bookingId = 'Vui lòng chọn booking cần tải ảnh preview';
    }
    if (!uploadFile) {
      errs.file = 'Vui lòng chọn tệp ảnh preview';
    } else if (!ALLOWED_MIME.has(uploadFile.type)) {
      errs.file = 'Chỉ chấp nhận tệp ảnh JPEG, PNG hoặc WebP';
    } else if (uploadFile.size > MAX_FILE_BYTES) {
      errs.file = 'Dung lượng ảnh không được vượt quá 5 MB';
    }
    if (uploadCaption.trim().length > 120) {
      errs.caption = 'Chú thích tối đa 120 ký tự';
    }
    return errs;
  }

  async function handleUploadSubmit(e) {
    e.preventDefault();
    if (uploading) return;
    setUploadError('');
    setUploadSuccess('');
    const errs = validateUpload();
    if (Object.keys(errs).length) {
      setUploadFieldErrors(errs);
      return;
    }
    setUploadFieldErrors({});
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', uploadFile);
      if (uploadCaption.trim()) formData.append('caption', uploadCaption.trim());

      const res = await apiRequest(`/api/bookings/${encodeURIComponent(targetBookingId)}/photos`, {
        method: 'POST',
        body: formData,
        isFormData: true,
      });
      setUploadSuccess(
        `Đã tải ảnh "${res?.photo?.filename || uploadFile.name}" lên booking ${targetBookingId}.`,
      );
      setUploadCaption('');
      setUploadFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (onUploaded) onUploaded(targetBookingId);
    } catch (err) {
      setUploadFieldErrors(err?.fields || {});
      setUploadError(err?.message || 'Không thể tải ảnh preview lên booking.');
    } finally {
      setUploading(false);
    }
  }

  const selectableBookings = fixedBookingId ? [fixedBookingId] : bookingIds;

  return (
    <Card variant="kraft" torn>
      <h2 id="upload-preview-heading" style={{ marginBottom: 'var(--space-8)' }}>
        Tải ảnh preview lên booking{fixedBookingId ? ` ${fixedBookingId}` : ''}
      </h2>
      <p style={{ color: 'var(--color-text-muted)' }}>
        Chấp nhận tệp ảnh JPEG, PNG hoặc WebP, dung lượng tối đa 5 MB mỗi tệp.
      </p>

      {selectableBookings.length === 0 ? (
        <EmptyState
          title="Chưa có booking để tải ảnh"
          message="Bạn cần có ít nhất một công việc được giao để tải ảnh preview."
        />
      ) : (
        <form className="upload-form" onSubmit={handleUploadSubmit} noValidate>
          {uploadError && (
            <BannerNotice variant="error" title="Tải ảnh chưa thành công" message={uploadError} />
          )}
          {uploadSuccess && (
            <BannerNotice variant="success" title="Đã tải ảnh preview" message={uploadSuccess} />
          )}

          {!fixedBookingId && (
            <div className={`field ${uploadFieldErrors.bookingId ? 'field--error' : ''}`}>
              <label htmlFor="upload-booking-select" className="field__label">
                Chọn booking
                <span className="field__required" aria-hidden="true">
                  *
                </span>
              </label>
              <select
                id="upload-booking-select"
                className="field__input"
                value={selectedBookingId}
                onChange={(e) => onSelectBookingId?.(e.target.value)}
                aria-invalid={Boolean(uploadFieldErrors.bookingId)}
                aria-describedby={uploadFieldErrors.bookingId ? 'upload-booking-error' : undefined}
              >
                {bookingIds.map((bid) => (
                  <option key={bid} value={bid}>
                    {bid}
                  </option>
                ))}
              </select>
              {uploadFieldErrors.bookingId && (
                <div id="upload-booking-error" className="field__error" role="alert">
                  <span>{uploadFieldErrors.bookingId}</span>
                </div>
              )}
            </div>
          )}

          <div className={`field ${uploadFieldErrors.file ? 'field--error' : ''}`}>
            <label htmlFor="preview-file-input" className="field__label">
              Tệp ảnh preview (JPEG, PNG, WebP · tối đa 5 MB)
              <span className="field__required" aria-hidden="true">
                *
              </span>
            </label>
            <input
              ref={fileInputRef}
              id="preview-file-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="field__input"
              aria-invalid={Boolean(uploadFieldErrors.file)}
              aria-describedby={uploadFieldErrors.file ? 'preview-file-error' : 'preview-file-hint'}
              onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
            />
            {uploadFieldErrors.file ? (
              <div id="preview-file-error" className="field__error" role="alert">
                <span>{uploadFieldErrors.file}</span>
              </div>
            ) : (
              <div id="preview-file-hint" className="field__hint">
                Hệ thống kiểm tra định dạng và dung lượng tối đa 5 MB trước khi gửi.
              </div>
            )}
          </div>

          <Field
            id="upload-caption-input"
            label="Chú thích ảnh (tuỳ chọn)"
            value={uploadCaption}
            onChange={(e) => setUploadCaption(e.target.value)}
            error={uploadFieldErrors.caption}
            hint="Tối đa 120 ký tự"
            placeholder="Ví dụ: Góc chân dung ánh sáng tự nhiên"
          />

          <div>
            <Button type="submit" variant="primary" disabled={uploading}>
              {uploading ? 'Đang tải ảnh…' : 'Tải ảnh preview'}
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}
