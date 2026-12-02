import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, ApiError } from '../../api/client';
import {
  AppShell,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Field,
  Loading,
  StatusBadge,
} from '../../components';
import './AdminBookingDetailPage.css';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const HTTPS_URL_RE = /^https:\/\/\S+$/i;

function formatVnd(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '—';
  return `${new Intl.NumberFormat('vi-VN').format(amount)}đ`;
}

function formatDateVi(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function addMinutesToTime(hhmm, deltaMinutes) {
  if (!TIME_RE.test(hhmm || '')) return '10:00';
  const [h, m] = hhmm.split(':').map(Number);
  const total = Math.min(23 * 60 + 59, Math.max(0, h * 60 + m + deltaMinutes));
  const nextH = String(Math.floor(total / 60)).padStart(2, '0');
  const nextM = String(total % 60).padStart(2, '0');
  return `${nextH}:${nextM}`;
}

function getPaymentStatusMeta(paymentStatus) {
  if (paymentStatus === 'FULLY_PAID') {
    return { label: 'Đã thanh toán 100%', theme: 'success' };
  }
  if (paymentStatus === 'DEPOSIT_PAID') {
    return { label: 'Đã cọc 30%', theme: 'warning' };
  }
  return { label: 'Chưa cọc', theme: 'danger' };
}

function renderStatusIcon(theme) {
  if (theme === 'success') {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M3.5 8.5L6.5 11.5L12.5 4.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (theme === 'danger') {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.75" />
        <path d="M8 4.5V8.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        <circle cx="8" cy="11.5" r="1" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.75" />
      <path d="M8 4.5V8L10.5 10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function normalizeSegmentsPayload(segments) {
  return segments.map((seg) => ({
    type: seg.type,
    startTime: seg.startTime,
    endTime: seg.endTime,
    staffId: seg.staffId,
    roomId: seg.type === 'SHOOT' ? seg.roomId || null : null,
  }));
}

function validateSegments(segments) {
  if (!Array.isArray(segments) || segments.length < 1 || segments.length > 5) {
    return 'Cần từ 1 đến 5 khung thời gian hợp lệ';
  }
  for (const seg of segments) {
    if (!['MAKEUP', 'SHOOT'].includes(seg.type)) {
      return 'Loại khung giờ phải là Trang điểm hoặc Chụp ảnh';
    }
    if (!TIME_RE.test(seg.startTime || '') || !TIME_RE.test(seg.endTime || '')) {
      return 'Giờ bắt đầu và kết thúc phải theo định dạng HH:MM';
    }
    if (seg.endTime <= seg.startTime) {
      return 'Giờ kết thúc phải sau giờ bắt đầu';
    }
    if (!seg.staffId) {
      return 'Vui lòng chọn nhân sự phụ trách cho mọi khung giờ';
    }
    if (seg.type === 'SHOOT' && !seg.roomId) {
      return 'Khung chụp ảnh cần chọn phòng chụp';
    }
  }
  return '';
}

function toEditableSegments(segments) {
  if (!Array.isArray(segments)) return [];
  return segments.map((seg) => ({
    type: seg.type || 'SHOOT',
    startTime: seg.startTime || '09:00',
    endTime: seg.endTime || '10:00',
    staffId: seg.staffId || '',
    roomId: seg.type === 'SHOOT' ? seg.roomId || '' : '',
  }));
}

/**
 * Isolated G10 Reschedule form with clash re-check (POST /api/schedule/check + PATCH /reschedule).
 */
function RescheduleFormCard({
  booking,
  staffList,
  roomsList,
  scheduleLoading,
  scheduleError,
  onReloadSchedule,
  onBookingUpdated,
}) {
  const isLocked = ['COMPLETED', 'CANCELLED'].includes(booking.status);
  const lockedNote = 'Không thể đổi lịch cho booking đã hoàn thành hoặc đã hủy';

  const [date, setDate] = useState(booking.date || '');
  const [segments, setSegments] = useState(() => toEditableSegments(booking.segments));
  const [reason, setReason] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [checking, setChecking] = useState(false);
  const [clashResult, setClashResult] = useState(null);
  const [clashError, setClashError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleDateChange(event) {
    const nextDate = event.target.value;
    setDate(nextDate);
    setClashResult(null);
    setClashError('');
    setSuccessMsg('');
    if (fieldErrors.date) {
      setFieldErrors((prev) => ({ ...prev, date: '' }));
    }
    if (DATE_RE.test(nextDate)) {
      onReloadSchedule(nextDate);
    }
  }

  function handleSegmentChange(index, key, value) {
    setClashResult(null);
    setClashError('');
    setSuccessMsg('');
    if (fieldErrors.segments) {
      setFieldErrors((prev) => ({ ...prev, segments: '' }));
    }
    setSegments((prev) =>
      prev.map((seg, i) => {
        if (i !== index) return seg;
        if (key === 'type') {
          return {
            ...seg,
            type: value,
            roomId: value === 'SHOOT' ? seg.roomId || roomsList[0]?.id || '' : '',
          };
        }
        return { ...seg, [key]: value };
      }),
    );
  }

  function handleAddSegment() {
    if (segments.length >= 5) return;
    const last = segments[segments.length - 1];
    const nextStart = last?.endTime || '14:00';
    setClashResult(null);
    setSegments((prev) => [
      ...prev,
      {
        type: 'SHOOT',
        startTime: nextStart,
        endTime: addMinutesToTime(nextStart, 60),
        staffId: staffList[0]?.id || '',
        roomId: roomsList[0]?.id || '',
      },
    ]);
  }

  function handleRemoveSegment(index) {
    if (segments.length <= 1) return;
    setClashResult(null);
    setSegments((prev) => prev.filter((_, i) => i !== index));
  }

  async function runClashCheck(dateVal, segmentsVal) {
    const errors = {};
    if (!DATE_RE.test(dateVal || '')) {
      errors.date = 'Ngày mới phải theo định dạng YYYY-MM-DD';
    }
    const segErr = validateSegments(segmentsVal);
    if (segErr) errors.segments = segErr;
    if (Object.keys(errors).length > 0) {
      setFieldErrors((prev) => ({ ...prev, ...errors }));
      setClashResult(null);
      setClashError('');
      return;
    }

    setChecking(true);
    setClashError('');
    setFieldErrors((prev) => ({ ...prev, date: '', segments: '' }));

    try {
      const data = await api.post('/schedule/check', {
        date: dateVal,
        segments: normalizeSegmentsPayload(segmentsVal),
        excludeBookingId: booking.id,
      });
      setClashResult(data || null);
    } catch (err) {
      setClashResult(null);
      if (err instanceof ApiError) {
        if (err.fields) {
          setFieldErrors((prev) => ({ ...prev, ...err.fields }));
        }
        setClashError(err.message);
      } else {
        setClashError('Không thể kiểm tra trùng lịch. Vui lòng thử lại.');
      }
    } finally {
      setChecking(false);
    }
  }

  function handleApplySuggestion(suggestion) {
    if (!suggestion) return;
    const nextDate = suggestion.date || date;
    const nextSegments = toEditableSegments(suggestion.segments);
    setDate(nextDate);
    setSegments(nextSegments);
    setFieldErrors({});
    setSubmitError('');
    if (DATE_RE.test(nextDate)) {
      onReloadSchedule(nextDate);
    }
    runClashCheck(nextDate, nextSegments);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isLocked || submitting) return;

    const errors = {};
    if (!DATE_RE.test(date || '')) {
      errors.date = 'Ngày mới phải theo định dạng YYYY-MM-DD';
    }
    const segErr = validateSegments(segments);
    if (segErr) errors.segments = segErr;
    const trimmedReason = reason.trim();
    if (trimmedReason.length < 3 || trimmedReason.length > 500) {
      errors.reason = 'Lý do đổi lịch phải từ 3 đến 500 ký tự';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError('');
      setSuccessMsg('');
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setSubmitError('');
    setSuccessMsg('');

    try {
      const data = await api.patch(`/bookings/${encodeURIComponent(booking.id)}/reschedule`, {
        date,
        segments: normalizeSegmentsPayload(segments),
        reason: trimmedReason,
      });
      if (data?.booking) {
        onBookingUpdated(data.booking);
        if (data.booking.date) setDate(data.booking.date);
        if (Array.isArray(data.booking.segments)) {
          setSegments(toEditableSegments(data.booking.segments));
        }
      }
      setReason('');
      setClashResult(null);
      setSuccessMsg('Đã cập nhật lịch chụp mới và đồng bộ lại phân công nhân sự.');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fields) {
          setFieldErrors(err.fields);
        }
        setSubmitError(err.message);
      } else {
        setSubmitError('Không thể đổi lịch chụp. Vui lòng thử lại.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card variant="paper" className="detail-card">
      <div>
        <h2>Đổi lịch chụp (kiểm tra trùng lịch)</h2>
        <p className="detail-card__sub">
          Hệ thống kiểm tra trùng nhân sự &amp; phòng chụp (loại trừ chính booking {booking.id})
          trước khi lưu lịch mới.
        </p>
      </div>

      {isLocked ? (
        <div className="detail-banner detail-banner--warning" role="status">
          <span className="detail-banner__icon">{renderStatusIcon('warning')}</span>
          <p>{lockedNote}.</p>
        </div>
      ) : null}

      {scheduleError ? (
        <ErrorState
          title="Không thể tải danh sách nhân sự & phòng chụp"
          message={scheduleError}
          onRetry={() => onReloadSchedule(date || booking.date)}
        />
      ) : null}

      {!scheduleError && scheduleLoading && staffList.length === 0 ? (
        <Loading label="Đang tải danh sách nhân sự và phòng chụp…" />
      ) : null}

      {successMsg ? (
        <div className="detail-banner detail-banner--success" role="status">
          <span className="detail-banner__icon">{renderStatusIcon('success')}</span>
          <p>{successMsg}</p>
        </div>
      ) : null}

      {submitError ? (
        <div className="detail-banner detail-banner--danger" role="alert">
          <span className="detail-banner__icon">{renderStatusIcon('danger')}</span>
          <p>{submitError}</p>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="detail-form">
        <div className="detail-form-row">
          <Field
            id="reschedule-date"
            name="date"
            type="date"
            label="Ngày chụp mới"
            required
            className="detail-field-full"
            value={date}
            disabled={isLocked || submitting}
            error={fieldErrors.date}
            onChange={handleDateChange}
          />
        </div>

        <fieldset className="detail-fieldset">
          <legend className="field__label">Khung giờ, nhân sự &amp; phòng chụp mới</legend>

          {segments.length === 0 ? (
            <p className="field__hint">Chưa có khung giờ nào.</p>
          ) : (
            <div className="detail-segments-list">
              {segments.map((seg, idx) => (
                <div key={`rseg-${idx}`} className="detail-segment-box">
                  <div className="detail-segment-box__top">
                    <strong>Khung #{idx + 1}</strong>
                    {segments.length > 1 ? (
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={isLocked || submitting || checking}
                        onClick={() => handleRemoveSegment(idx)}
                      >
                        Xóa khung
                      </Button>
                    ) : null}
                  </div>

                  <div className="detail-segment-grid">
                    <div className="detail-field">
                      <label htmlFor={`rseg-type-${idx}`} className="field__label">
                        Hạng mục
                      </label>
                      <select
                        id={`rseg-type-${idx}`}
                        className="field__input"
                        value={seg.type}
                        disabled={isLocked || submitting}
                        aria-invalid={fieldErrors.segments ? 'true' : undefined}
                        aria-describedby={
                          fieldErrors.segments ? 'reschedule-segments-error' : undefined
                        }
                        onChange={(e) => handleSegmentChange(idx, 'type', e.target.value)}
                      >
                        <option value="MAKEUP">Trang điểm</option>
                        <option value="SHOOT">Chụp ảnh</option>
                      </select>
                    </div>

                    <div className="detail-field">
                      <label htmlFor={`rseg-start-${idx}`} className="field__label">
                        Giờ bắt đầu
                      </label>
                      <input
                        id={`rseg-start-${idx}`}
                        type="time"
                        className="field__input"
                        value={seg.startTime}
                        disabled={isLocked || submitting}
                        aria-invalid={fieldErrors.segments ? 'true' : undefined}
                        aria-describedby={
                          fieldErrors.segments ? 'reschedule-segments-error' : undefined
                        }
                        onChange={(e) => handleSegmentChange(idx, 'startTime', e.target.value)}
                      />
                    </div>

                    <div className="detail-field">
                      <label htmlFor={`rseg-end-${idx}`} className="field__label">
                        Giờ kết thúc
                      </label>
                      <input
                        id={`rseg-end-${idx}`}
                        type="time"
                        className="field__input"
                        value={seg.endTime}
                        disabled={isLocked || submitting}
                        aria-invalid={fieldErrors.segments ? 'true' : undefined}
                        aria-describedby={
                          fieldErrors.segments ? 'reschedule-segments-error' : undefined
                        }
                        onChange={(e) => handleSegmentChange(idx, 'endTime', e.target.value)}
                      />
                    </div>

                    <div className="detail-field">
                      <label htmlFor={`rseg-staff-${idx}`} className="field__label">
                        Nhân sự
                      </label>
                      <select
                        id={`rseg-staff-${idx}`}
                        className="field__input"
                        value={seg.staffId}
                        disabled={isLocked || submitting}
                        aria-invalid={fieldErrors.segments ? 'true' : undefined}
                        aria-describedby={
                          fieldErrors.segments ? 'reschedule-segments-error' : undefined
                        }
                        onChange={(e) => handleSegmentChange(idx, 'staffId', e.target.value)}
                      >
                        <option value="">— Chọn nhân sự —</option>
                        {staffList.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({s.specialtyLabel || s.specialty})
                          </option>
                        ))}
                      </select>
                    </div>

                    {seg.type === 'SHOOT' ? (
                      <div className="detail-field">
                        <label htmlFor={`rseg-room-${idx}`} className="field__label">
                          Phòng chụp
                        </label>
                        <select
                          id={`rseg-room-${idx}`}
                          className="field__input"
                          value={seg.roomId}
                          disabled={isLocked || submitting}
                          aria-invalid={fieldErrors.segments ? 'true' : undefined}
                          aria-describedby={
                            fieldErrors.segments ? 'reschedule-segments-error' : undefined
                          }
                          onChange={(e) => handleSegmentChange(idx, 'roomId', e.target.value)}
                        >
                          <option value="">— Chọn phòng —</option>
                          {roomsList.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}

          {fieldErrors.segments ? (
            <div id="reschedule-segments-error" className="field__error" role="alert">
              {renderStatusIcon('danger')}
              <span>{fieldErrors.segments}</span>
            </div>
          ) : null}

          <div className="detail-actions-row">
            <Button
              type="button"
              variant="ghost"
              disabled={isLocked || segments.length >= 5 || submitting}
              onClick={handleAddSegment}
            >
              + Thêm khung thời gian
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={isLocked || checking || submitting}
              onClick={() => runClashCheck(date, segments)}
            >
              {checking ? 'Đang kiểm tra trùng lịch…' : 'Kiểm tra trùng lịch'}
            </Button>
          </div>
        </fieldset>

        {clashError ? (
          <div className="detail-banner detail-banner--danger" role="alert">
            <span className="detail-banner__icon">{renderStatusIcon('danger')}</span>
            <p>{clashError}</p>
          </div>
        ) : null}

        {clashResult && clashResult.hasClash ? (
          <div className="detail-clash-box detail-clash-box--conflict" role="alert">
            <div className="detail-clash-box__head">
              <span className="detail-banner__icon">{renderStatusIcon('danger')}</span>
              <strong>Phát hiện trùng lịch</strong>
            </div>
            <p className="detail-clash-box__summary">{clashResult.summary}</p>
            {Array.isArray(clashResult.conflicts) && clashResult.conflicts.length > 0 ? (
              <ul className="detail-clash-reasons">
                {clashResult.conflicts.map((c, idx) => (
                  <li key={`${c.resourceId}-${idx}`}>
                    <strong>{c.resourceName}</strong> (yêu cầu{' '}
                    <span className="detail-numeric">
                      {c.requestedStart}–{c.requestedEnd}
                    </span>
                    , bận{' '}
                    <span className="detail-numeric">
                      {c.busyStart}–{c.busyEnd}
                    </span>
                    ): {c.reason}
                  </li>
                ))}
              </ul>
            ) : null}
            {Array.isArray(clashResult.suggestions) && clashResult.suggestions.length > 0 ? (
              <div className="detail-suggestions">
                <p className="detail-suggestions__title">
                  <strong>Gợi ý khung giờ trống thay thế:</strong>
                </p>
                <ul className="detail-suggestions__list">
                  {clashResult.suggestions.map((sug, idx) => (
                    <li key={`rsug-${idx}`} className="detail-suggestions__item">
                      <span className="detail-suggestions__label">
                        Ngày <span className="detail-numeric">{formatDateVi(sug.date)}</span>:{' '}
                        {sug.label}
                      </span>
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={checking || submitting}
                        onClick={() => handleApplySuggestion(sug)}
                      >
                        Áp dụng khung giờ này
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}

        {clashResult && !clashResult.hasClash ? (
          <div className="detail-clash-box detail-clash-box--free" role="status">
            <div className="detail-clash-box__head">
              <span className="detail-banner__icon">{renderStatusIcon('success')}</span>
              <strong>Không trùng lịch</strong>
            </div>
            <p className="detail-clash-box__summary">{clashResult.summary}</p>
          </div>
        ) : null}

        <div className={`detail-field ${fieldErrors.reason ? 'detail-field--error' : ''}`}>
          <label htmlFor="reschedule-reason" className="field__label">
            Lý do đổi lịch
            <span className="field__required" aria-hidden="true">
              *
            </span>
          </label>
          <textarea
            id="reschedule-reason"
            name="reason"
            rows={2}
            maxLength={500}
            className="field__input detail-textarea"
            placeholder="Ví dụ: Khách bận buổi sáng nên dời sang 14:00 cùng ngày."
            value={reason}
            disabled={isLocked || submitting}
            aria-invalid={Boolean(fieldErrors.reason)}
            aria-describedby={
              fieldErrors.reason ? 'reschedule-reason-error' : 'reschedule-reason-hint'
            }
            onChange={(e) => {
              setReason(e.target.value);
              if (fieldErrors.reason) {
                setFieldErrors((prev) => ({ ...prev, reason: '' }));
              }
            }}
          />
          {fieldErrors.reason ? (
            <div id="reschedule-reason-error" className="field__error" role="alert">
              {renderStatusIcon('danger')}
              <span>{fieldErrors.reason}</span>
            </div>
          ) : (
            <div id="reschedule-reason-hint" className="field__hint">
              Từ 3 đến 500 ký tự ({reason.length}/500)
            </div>
          )}
        </div>

        <div className="detail-actions-row">
          <Button
            type="submit"
            variant="primary"
            disabled={isLocked || submitting}
            note={isLocked ? lockedNote : undefined}
          >
            {submitting ? 'Đang lưu lịch mới…' : 'Xác nhận đổi lịch'}
          </Button>
        </div>
      </form>
    </Card>
  );
}

/**
 * Isolated G10 Final Delivery Link form (PATCH /api/bookings/{id}/delivery-link).
 */
function DeliveryLinkFormCard({ booking, onBookingUpdated }) {
  const canAttachLink = booking.status === 'BOOKED';
  const blockedNote = 'Chỉ có thể gắn link ảnh chỉnh cuối khi booking ở trạng thái Đã đặt lịch';

  const [finalFileUrl, setFinalFileUrl] = useState(booking.finalFileUrl || '');
  const [finalFileNote, setFinalFileNote] = useState(booking.finalFileNote || '');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!canAttachLink || submitting) return;

    const trimmedUrl = finalFileUrl.trim();
    const trimmedNote = finalFileNote.trim();
    const errors = {};
    if (!HTTPS_URL_RE.test(trimmedUrl) || trimmedUrl.length > 500) {
      errors.finalFileUrl = 'Link file ảnh phải bắt đầu bằng https://';
    }
    if (trimmedNote.length > 500) {
      errors.finalFileNote = 'Ghi chú tối đa 500 ký tự';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError('');
      setSuccessMsg('');
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setSubmitError('');
    setSuccessMsg('');

    try {
      const data = await api.patch(`/bookings/${encodeURIComponent(booking.id)}/delivery-link`, {
        finalFileUrl: trimmedUrl,
        finalFileNote: trimmedNote,
      });
      if (data?.booking) {
        onBookingUpdated(data.booking);
        setFinalFileUrl(data.booking.finalFileUrl ?? trimmedUrl);
        setFinalFileNote(data.booking.finalFileNote ?? trimmedNote);
      }
      setSuccessMsg(
        'Đã lưu link file ảnh chỉnh cuối. Khách hàng đã có thể bấm Nhận ảnh sau khi thanh toán đủ 70% còn lại.',
      );
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fields) {
          setFieldErrors(err.fields);
        }
        setSubmitError(err.message);
      } else {
        setSubmitError('Không thể lưu link giao ảnh. Vui lòng thử lại.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card variant="kraft" className="detail-card">
      <div>
        <h2>Gắn link file ảnh chỉnh cuối</h2>
        <p className="detail-card__sub">
          Nhập đường dẫn tải bộ ảnh đã chỉnh sửa hoàn thiện (https://...) để khách hàng mở và xác
          nhận Nhận ảnh ở bước G9.
        </p>
      </div>

      {!canAttachLink ? (
        <div className="detail-banner detail-banner--warning" role="status">
          <span className="detail-banner__icon">{renderStatusIcon('warning')}</span>
          <p>{blockedNote}.</p>
        </div>
      ) : null}

      {successMsg ? (
        <div className="detail-banner detail-banner--success" role="status">
          <span className="detail-banner__icon">{renderStatusIcon('success')}</span>
          <p>{successMsg}</p>
        </div>
      ) : null}

      {submitError ? (
        <div className="detail-banner detail-banner--danger" role="alert">
          <span className="detail-banner__icon">{renderStatusIcon('danger')}</span>
          <p>{submitError}</p>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="detail-form">
        <Field
          id="delivery-final-url"
          name="finalFileUrl"
          type="url"
          label="Đường dẫn file ảnh chỉnh cuối (https://)"
          required
          className="detail-field-full"
          placeholder="https://files.gradstudio.test/deliveries/GS-1023-final.zip"
          value={finalFileUrl}
          disabled={!canAttachLink || submitting}
          error={fieldErrors.finalFileUrl}
          hint="Bắt đầu bằng https://, tối đa 500 ký tự"
          onChange={(e) => {
            setFinalFileUrl(e.target.value);
            if (fieldErrors.finalFileUrl) {
              setFieldErrors((prev) => ({ ...prev, finalFileUrl: '' }));
            }
          }}
        />

        <div className={`detail-field ${fieldErrors.finalFileNote ? 'detail-field--error' : ''}`}>
          <label htmlFor="delivery-final-note" className="field__label">
            Ghi chú gửi khách khi nhận ảnh (không bắt buộc)
          </label>
          <textarea
            id="delivery-final-note"
            name="finalFileNote"
            rows={2}
            maxLength={500}
            className="field__input detail-textarea"
            placeholder="Ví dụ: Đủ 10 ảnh chỉnh sửa độ phân giải cao. Link lưu trữ trong 30 ngày."
            value={finalFileNote}
            disabled={!canAttachLink || submitting}
            aria-invalid={Boolean(fieldErrors.finalFileNote)}
            aria-describedby={
              fieldErrors.finalFileNote ? 'delivery-final-note-error' : 'delivery-final-note-hint'
            }
            onChange={(e) => {
              setFinalFileNote(e.target.value);
              if (fieldErrors.finalFileNote) {
                setFieldErrors((prev) => ({ ...prev, finalFileNote: '' }));
              }
            }}
          />
          {fieldErrors.finalFileNote ? (
            <div id="delivery-final-note-error" className="field__error" role="alert">
              {renderStatusIcon('danger')}
              <span>{fieldErrors.finalFileNote}</span>
            </div>
          ) : (
            <div id="delivery-final-note-hint" className="field__hint">
              {finalFileNote.length}/500 ký tự
            </div>
          )}
        </div>

        <div className="detail-actions-row">
          <Button
            type="submit"
            variant="primary"
            disabled={!canAttachLink || submitting}
            note={!canAttachLink ? blockedNote : undefined}
          >
            {submitting ? 'Đang lưu link ảnh…' : 'Lưu link file ảnh'}
          </Button>
        </div>
      </form>
    </Card>
  );
}

/**
 * Isolated G10 Cancel booking form (PATCH /api/bookings/{id}/cancel).
 */
function CancelBookingFormCard({ booking, onBookingUpdated }) {
  const isLocked = ['COMPLETED', 'CANCELLED'].includes(booking.status);
  const lockedNote = 'Booking này đã hoàn thành hoặc đã hủy';

  const [reason, setReason] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isLocked || submitting) return;

    const trimmedReason = reason.trim();
    if (trimmedReason.length < 5 || trimmedReason.length > 500) {
      setFieldErrors({ reason: 'Lý do hủy phải từ 5 đến 500 ký tự' });
      setSubmitError('');
      setSuccessMsg('');
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setSubmitError('');
    setSuccessMsg('');

    try {
      const data = await api.patch(`/bookings/${encodeURIComponent(booking.id)}/cancel`, {
        reason: trimmedReason,
      });
      if (data?.booking) {
        onBookingUpdated(data.booking);
      }
      setReason('');
      setSuccessMsg('Đã hủy booking và giải phóng nhân sự cùng phòng chụp.');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fields) {
          setFieldErrors(err.fields);
        }
        setSubmitError(err.message);
      } else {
        setSubmitError('Không thể hủy booking. Vui lòng thử lại.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card variant="paper" className="detail-card detail-card--danger-zone">
      <div>
        <h2>Hủy booking</h2>
        <p className="detail-card__sub">
          Hủy lịch chụp sẽ chuyển trạng thái sang Đã hủy và giải phóng toàn bộ khung giờ của nhân sự
          cũng như phòng chụp.
        </p>
      </div>

      {successMsg ? (
        <div className="detail-banner detail-banner--success" role="status">
          <span className="detail-banner__icon">{renderStatusIcon('success')}</span>
          <p>{successMsg}</p>
        </div>
      ) : null}

      {submitError ? (
        <div className="detail-banner detail-banner--danger" role="alert">
          <span className="detail-banner__icon">{renderStatusIcon('danger')}</span>
          <p>{submitError}</p>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="detail-form">
        <div className={`detail-field ${fieldErrors.reason ? 'detail-field--error' : ''}`}>
          <label htmlFor="cancel-booking-reason" className="field__label">
            Lý do hủy booking
            <span className="field__required" aria-hidden="true">
              *
            </span>
          </label>
          <textarea
            id="cancel-booking-reason"
            name="reason"
            rows={2}
            maxLength={500}
            className="field__input detail-textarea"
            placeholder="Ví dụ: Khách báo hoãn lịch chụp do trùng lịch thi học kỳ."
            value={reason}
            disabled={isLocked || submitting}
            aria-invalid={Boolean(fieldErrors.reason)}
            aria-describedby={
              fieldErrors.reason ? 'cancel-booking-reason-error' : 'cancel-booking-reason-hint'
            }
            onChange={(e) => {
              setReason(e.target.value);
              if (fieldErrors.reason) {
                setFieldErrors((prev) => ({ ...prev, reason: '' }));
              }
            }}
          />
          {fieldErrors.reason ? (
            <div id="cancel-booking-reason-error" className="field__error" role="alert">
              {renderStatusIcon('danger')}
              <span>{fieldErrors.reason}</span>
            </div>
          ) : (
            <div id="cancel-booking-reason-hint" className="field__hint">
              Tối thiểu 5 ký tự, tối đa 500 ký tự ({reason.length}/500)
            </div>
          )}
        </div>

        <div className="detail-actions-row">
          <Button
            type="submit"
            variant="secondary"
            disabled={isLocked || submitting}
            note={isLocked ? lockedNote : undefined}
          >
            {submitting ? 'Đang hủy booking…' : 'Xác nhận hủy booking'}
          </Button>
        </div>
      </form>
    </Card>
  );
}

/**
 * G10 Admin booking detail, reschedule with clash re-check, cancel, and final delivery link page.
 */
export function AdminBookingDetailPage() {
  const { code } = useParams();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState('');
  const [loadError, setLoadError] = useState('');

  const [staffList, setStaffList] = useState([]);
  const [roomsList, setRoomsList] = useState([]);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [scheduleError, setScheduleError] = useState('');

  const loadScheduleResources = useCallback(async (dateStr) => {
    const targetDate = DATE_RE.test(dateStr || '') ? dateStr : '2026-10-24';
    setScheduleLoading(true);
    setScheduleError('');
    try {
      const data = await api.get(`/schedule?date=${encodeURIComponent(targetDate)}`);
      setStaffList(Array.isArray(data?.staff) ? data.staff : []);
      setRoomsList(Array.isArray(data?.rooms) ? data.rooms : []);
    } catch (err) {
      setScheduleError(
        err instanceof ApiError
          ? err.message
          : 'Không thể tải danh sách nhân sự và phòng chụp. Vui lòng thử lại.',
      );
    } finally {
      setScheduleLoading(false);
    }
  }, []);

  const fetchBookingDetail = useCallback(async () => {
    if (!code) return;
    setLoading(true);
    setNotFoundError('');
    setLoadError('');

    try {
      const data = await api.get(`/bookings/${encodeURIComponent(code)}`);
      const nextBooking = data?.booking || null;
      setBooking(nextBooking);
      if (nextBooking?.date) {
        loadScheduleResources(nextBooking.date);
      }
    } catch (err) {
      setBooking(null);
      if (err instanceof ApiError && err.status === 404) {
        setNotFoundError(err.message || `Không tìm thấy lịch chụp ${code}`);
      } else if (err instanceof ApiError) {
        setLoadError(err.message);
      } else {
        setLoadError('Không thể tải chi tiết booking. Vui lòng thử lại.');
      }
    } finally {
      setLoading(false);
    }
  }, [code, loadScheduleResources]);

  useEffect(() => {
    let active = true;

    async function loadOnMount() {
      if (!code) {
        setLoading(false);
        setNotFoundError('Thiếu mã booking cần xem.');
        return;
      }

      try {
        const data = await api.get(`/bookings/${encodeURIComponent(code)}`);
        if (!active) return;
        const nextBooking = data?.booking || null;
        setBooking(nextBooking);
        setNotFoundError('');
        setLoadError('');
        setLoading(false);

        if (nextBooking?.date) {
          setScheduleLoading(true);
          try {
            const schedData = await api.get(
              `/schedule?date=${encodeURIComponent(nextBooking.date)}`,
            );
            if (!active) return;
            setStaffList(Array.isArray(schedData?.staff) ? schedData.staff : []);
            setRoomsList(Array.isArray(schedData?.rooms) ? schedData.rooms : []);
            setScheduleError('');
          } catch (schedErr) {
            if (!active) return;
            setScheduleError(
              schedErr instanceof ApiError
                ? schedErr.message
                : 'Không thể tải danh sách nhân sự và phòng chụp.',
            );
          } finally {
            if (active) setScheduleLoading(false);
          }
        }
      } catch (err) {
        if (!active) return;
        setBooking(null);
        if (err instanceof ApiError && err.status === 404) {
          setNotFoundError(err.message || `Không tìm thấy lịch chụp ${code}`);
        } else if (err instanceof ApiError) {
          setLoadError(err.message);
        } else {
          setLoadError('Không thể tải chi tiết booking. Vui lòng thử lại.');
        }
        setLoading(false);
      }
    }

    loadOnMount();

    return () => {
      active = false;
    };
  }, [code]);

  const payMeta = booking ? getPaymentStatusMeta(booking.paymentStatus) : null;

  return (
    <AppShell>
      <div className="admin-booking-detail-page">
        <div className="detail-top-nav">
          <Link to="/admin/bookings" className="detail-back-link">
            ← Quay lại danh sách booking
          </Link>
          {booking?.conversationId ? (
            <Link
              to={`/admin/tu-van?conversationId=${encodeURIComponent(booking.conversationId)}`}
              className="detail-back-link"
            >
              Mở hội thoại gốc
            </Link>
          ) : null}
        </div>

        {loading ? (
          <Card variant="paper" className="detail-card">
            <h1>Chi tiết quản lý booking ({code})</h1>
            <Loading label={`Đang tải thông tin booking ${code}…`} />
          </Card>
        ) : null}

        {!loading && notFoundError ? (
          <Card variant="paper" className="detail-card">
            <h1>Không tìm thấy booking ({code})</h1>
            <EmptyState
              title="Mã booking không tồn tại"
              message={notFoundError}
              action={
                <Link to="/admin/bookings" className="detail-primary-link">
                  Quay lại danh sách booking
                </Link>
              }
            />
          </Card>
        ) : null}

        {!loading && loadError ? (
          <Card variant="paper" className="detail-card">
            <h1>Chi tiết quản lý booking ({code})</h1>
            <ErrorState
              title="Không thể tải chi tiết booking"
              message={loadError}
              onRetry={fetchBookingDetail}
            />
          </Card>
        ) : null}

        {!loading && !notFoundError && !loadError && booking ? (
          <>
            <Card variant="paper" className="detail-card">
              <div className="detail-header">
                <div className="detail-header__intro">
                  <span className="detail-header__kicker" aria-hidden="true">
                    Hồ sơ lịch chụp · Quản lý studio
                  </span>
                  <h1>Quản lý booking {booking.id}</h1>
                  <p className="detail-header__customer">{booking.customerName}</p>
                </div>
                <div className="detail-header__badges">
                  <StatusBadge status={booking.status} />
                  <span className={`detail-pay-pill detail-pay-pill--${payMeta.theme}`}>
                    <span className="detail-pay-pill__icon">{renderStatusIcon(payMeta.theme)}</span>
                    <span>{payMeta.label}</span>
                  </span>
                </div>
              </div>

              <dl className="detail-summary-grid">
                <div className="detail-summary-grid__row">
                  <dt>Gói chụp</dt>
                  <dd>
                    {booking.packageName} ({booking.editedPhotos} ảnh chỉnh)
                  </dd>
                </div>
                <div className="detail-summary-grid__row">
                  <dt>Loại chụp</dt>
                  <dd>{booking.shootType}</dd>
                </div>
                <div className="detail-summary-grid__row">
                  <dt>Ngày chụp hiện tại</dt>
                  <dd className="detail-numeric">{formatDateVi(booking.date)}</dd>
                </div>
                <div className="detail-summary-grid__row">
                  <dt>Dịch vụ kèm theo</dt>
                  <dd>
                    {Array.isArray(booking.extras) && booking.extras.length > 0
                      ? booking.extras.map((ex) => ex.name).join(', ')
                      : 'Không chọn thêm'}
                  </dd>
                </div>
              </dl>

              <div className="detail-sub-grid">
                <div className="detail-info-box">
                  <h2>Khung giờ &amp; phân công hiện tại</h2>
                  {Array.isArray(booking.segments) && booking.segments.length > 0 ? (
                    <ul className="detail-current-segments">
                      {booking.segments.map((seg, idx) => (
                        <li key={`${seg.type}-${seg.startTime}-${idx}`}>
                          <Badge>{seg.type === 'MAKEUP' ? 'Trang điểm' : 'Chụp ảnh'}</Badge>
                          <strong className="detail-numeric">
                            {seg.startTime}–{seg.endTime}
                          </strong>
                          <span>
                            Nhân sự: <strong>{seg.staffName}</strong>
                            {seg.roomName ? ` · ${seg.roomName}` : ''}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="detail-muted">Chưa có khung giờ.</p>
                  )}
                </div>

                <div className="detail-info-box">
                  <h2>Chi phí &amp; thanh toán</h2>
                  <dl className="detail-pricing-dl">
                    <div className="detail-pricing-dl__row">
                      <dt>Tổng chi phí</dt>
                      <dd className="detail-pricing-dl__total detail-numeric">
                        {formatVnd(booking.totalPrice)}
                      </dd>
                    </div>
                    <div className="detail-pricing-dl__row">
                      <dt>Cọc 30%</dt>
                      <dd className="detail-numeric">{formatVnd(booking.depositAmount)}</dd>
                    </div>
                    <div className="detail-pricing-dl__row">
                      <dt>Phần còn lại 70%</dt>
                      <dd className="detail-numeric">{formatVnd(booking.remainingAmount)}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              {booking.finalFileUrl ? (
                <div className="detail-banner detail-banner--success" role="status">
                  <span className="detail-banner__icon">{renderStatusIcon('success')}</span>
                  <div className="detail-banner__body">
                    <p>
                      <strong>Link file ảnh chỉnh cuối đã gắn:</strong>{' '}
                      <a
                        href={booking.finalFileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="detail-external-link"
                      >
                        {booking.finalFileUrl}
                      </a>
                    </p>
                    {booking.finalFileNote ? <p>Ghi chú: {booking.finalFileNote}</p> : null}
                  </div>
                </div>
              ) : null}

              {booking.status === 'CANCELLED' && booking.cancelReason ? (
                <div className="detail-banner detail-banner--danger" role="status">
                  <span className="detail-banner__icon">{renderStatusIcon('danger')}</span>
                  <p>
                    <strong>Booking đã bị hủy:</strong> {booking.cancelReason}
                  </p>
                </div>
              ) : null}
            </Card>

            <RescheduleFormCard
              key={`reschedule-${booking.id}-${booking.status}`}
              booking={booking}
              staffList={staffList}
              roomsList={roomsList}
              scheduleLoading={scheduleLoading}
              scheduleError={scheduleError}
              onReloadSchedule={loadScheduleResources}
              onBookingUpdated={setBooking}
            />

            <DeliveryLinkFormCard
              key={`delivery-${booking.id}-${booking.status}`}
              booking={booking}
              onBookingUpdated={setBooking}
            />

            <CancelBookingFormCard
              key={`cancel-${booking.id}-${booking.status}`}
              booking={booking}
              onBookingUpdated={setBooking}
            />
          </>
        ) : null}
      </div>
    </AppShell>
  );
}

export default AdminBookingDetailPage;
