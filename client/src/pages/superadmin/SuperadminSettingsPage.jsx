import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '../../api/client';
import { AppShell, Button, Card, EmptyState, ErrorState, Field, Loading } from '../../components';
import './SuperadminSettingsPage.css';

const WEEKDAY_LABELS = {
  1: 'Thứ Hai',
  2: 'Thứ Ba',
  3: 'Thứ Tư',
  4: 'Thứ Năm',
  5: 'Thứ Sáu',
  6: 'Thứ Bảy',
  7: 'Chủ nhật',
};

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * G11 Superadmin system settings screen (/superadmin/settings).
 * Reads GET /api/settings and saves via PUT /api/settings from docs/api/10-admin.md.
 */
export function SuperadminSettingsPage() {
  const [openingHours, setOpeningHours] = useState([]);
  const [reminderHoursBefore, setReminderHoursBefore] = useState('24');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const retryLoad = useCallback(() => {
    setLoading(true);
    setLoadError('');
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get('/settings')
      .then((data) => {
        if (!active) return;
        setOpeningHours(Array.isArray(data?.openingHours) ? data.openingHours : []);
        setReminderHoursBefore(
          data?.reminderHoursBefore !== undefined ? String(data.reminderHoursBefore) : '24',
        );
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError) {
          setLoadError(err.message);
        } else {
          setLoadError('Không thể tải cấu hình hệ thống. Vui lòng thử lại.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function updateDay(index, patch) {
    setOpeningHours((prev) => prev.map((day, idx) => (idx === index ? { ...day, ...patch } : day)));
    const keyClose = `openingHours.${index}.close`;
    const keyWeekday = `openingHours.${index}.weekday`;
    if (fieldErrors[keyClose] || fieldErrors[keyWeekday] || fieldErrors.openingHours) {
      setFieldErrors((prev) => ({
        ...prev,
        openingHours: '',
        [keyClose]: '',
        [keyWeekday]: '',
      }));
    }
    if (submitError) setSubmitError('');
    if (successMessage) setSuccessMessage('');
  }

  function validateClient() {
    const errors = {};
    if (openingHours.length !== 7) {
      errors.openingHours = 'Cần cấu hình đủ 7 ngày trong tuần';
    } else {
      openingHours.forEach((day, idx) => {
        if (!TIME_RE.test(day.open || '') || !TIME_RE.test(day.close || '')) {
          errors[`openingHours.${idx}.close`] = 'Giờ mở/đóng cửa phải theo định dạng HH:MM';
        } else if (!day.isClosed && day.close <= day.open) {
          errors[`openingHours.${idx}.close`] = 'Giờ đóng cửa phải sau giờ mở cửa';
        }
      });
    }

    const parsedLead = Number(reminderHoursBefore);
    if (!Number.isInteger(parsedLead) || parsedLead < 1 || parsedLead > 72) {
      errors.reminderHoursBefore = 'Thời gian nhắc lịch phải từ 1 đến 72 giờ';
    }
    return errors;
  }

  async function handleSave(event) {
    event.preventDefault();
    if (saving) return;

    const errors = validateClient();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError('');
      setSuccessMessage('');
      return;
    }

    setSaving(true);
    setFieldErrors({});
    setSubmitError('');
    setSuccessMessage('');

    try {
      const saved = await api.put('/settings', {
        openingHours,
        reminderHoursBefore: Number(reminderHoursBefore),
      });
      if (Array.isArray(saved?.openingHours)) {
        setOpeningHours(saved.openingHours);
      }
      if (saved?.reminderHoursBefore !== undefined) {
        setReminderHoursBefore(String(saved.reminderHoursBefore));
      }
      setSuccessMessage('Đã lưu cấu hình giờ mở cửa và thời gian nhắc lịch.');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fields) {
          setFieldErrors(err.fields);
        }
        setSubmitError(err.message);
      } else {
        setSubmitError('Không thể lưu cấu hình hệ thống. Vui lòng thử lại.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <div className="settings-page pa2-studio">
        <header className="settings-page__header">
          <p className="settings-page__eyebrow pa2-eyebrow">Superadmin / Cấu hình studio</p>
          <h1>Cấu hình hệ thống studio</h1>
          <p className="settings-page__subtitle">
            Thiết lập giờ mở/đóng cửa theo từng ngày trong tuần và thời gian gửi nhắc lịch trước
            buổi chụp.
          </p>
        </header>

        {loading ? (
          <Loading label="Đang tải cấu hình hệ thống…" />
        ) : loadError ? (
          <ErrorState
            title="Không thể tải cấu hình hệ thống"
            message={loadError}
            onRetry={retryLoad}
          />
        ) : openingHours.length === 0 ? (
          <EmptyState
            title="Chưa có lịch giờ mở cửa"
            message="Cấu hình giờ mở cửa theo ngày hiện đang trống."
          />
        ) : (
          <Card variant="paper" className="settings-card">
            <div className="pa2-tape" aria-hidden="true" />
            {successMessage ? (
              <div className="settings-success" role="status">
                <span aria-hidden="true">✓</span>
                <span>{successMessage}</span>
              </div>
            ) : null}

            {submitError ? (
              <ErrorState title="Lưu cấu hình chưa thành công" message={submitError} />
            ) : null}

            {fieldErrors.openingHours ? (
              <div className="field__error" role="alert">
                <span>{fieldErrors.openingHours}</span>
              </div>
            ) : null}

            <form onSubmit={handleSave} noValidate className="settings-form">
              <fieldset className="settings-fieldset">
                <legend className="settings-legend">Giờ mở cửa hàng tuần</legend>
                <div className="hours-list">
                  {openingHours.map((day, idx) => {
                    const rowError =
                      fieldErrors[`openingHours.${idx}.close`] ||
                      fieldErrors[`openingHours.${idx}.weekday`] ||
                      '';
                    const errorId = rowError ? `day-${day.weekday}-error` : undefined;
                    return (
                      <div
                        key={day.weekday}
                        className={`hour-row ${rowError ? 'hour-row--error' : ''}`}
                      >
                        <div className="hour-row__day">
                          <strong>{WEEKDAY_LABELS[day.weekday] || `Ngày ${day.weekday}`}</strong>
                          <label
                            className="hour-row__closed-label"
                            htmlFor={`closed-${day.weekday}`}
                          >
                            <input
                              id={`closed-${day.weekday}`}
                              type="checkbox"
                              checked={Boolean(day.isClosed)}
                              onChange={(e) => updateDay(idx, { isClosed: e.target.checked })}
                            />
                            <span>Nghỉ cả ngày</span>
                          </label>
                        </div>

                        <div className="hour-row__times">
                          <div className="hour-row__time-field">
                            <label htmlFor={`open-${day.weekday}`} className="field__label">
                              Giờ mở cửa
                            </label>
                            <input
                              id={`open-${day.weekday}`}
                              type="text"
                              inputMode="numeric"
                              value={day.open || ''}
                              disabled={Boolean(day.isClosed)}
                              aria-invalid={Boolean(rowError)}
                              aria-describedby={errorId}
                              className="field__input"
                              onChange={(e) => updateDay(idx, { open: e.target.value })}
                            />
                          </div>

                          <div className="hour-row__time-field">
                            <label htmlFor={`close-${day.weekday}`} className="field__label">
                              Giờ đóng cửa
                            </label>
                            <input
                              id={`close-${day.weekday}`}
                              type="text"
                              inputMode="numeric"
                              value={day.close || ''}
                              disabled={Boolean(day.isClosed)}
                              aria-invalid={Boolean(rowError)}
                              aria-describedby={errorId}
                              className="field__input"
                              onChange={(e) => updateDay(idx, { close: e.target.value })}
                            />
                          </div>
                        </div>

                        {rowError ? (
                          <div id={errorId} className="field__error hour-row__error" role="alert">
                            <span>{rowError}</span>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </fieldset>

              <Field
                id="settings-reminder-hours"
                name="reminderHoursBefore"
                type="number"
                min={1}
                max={72}
                label="Nhắc lịch trước giờ chụp (giờ)"
                required
                hint="Nhập số nguyên từ 1 đến 72 giờ."
                value={reminderHoursBefore}
                onChange={(e) => {
                  setReminderHoursBefore(e.target.value);
                  if (fieldErrors.reminderHoursBefore) {
                    setFieldErrors((prev) => ({ ...prev, reminderHoursBefore: '' }));
                  }
                  if (submitError) setSubmitError('');
                  if (successMessage) setSuccessMessage('');
                }}
                error={fieldErrors.reminderHoursBefore}
              />

              <div className="settings-actions">
                <Button type="submit" variant="primary" disabled={saving}>
                  {saving ? 'Đang lưu…' : 'Lưu cấu hình'}
                </Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </AppShell>
  );
}

export default SuperadminSettingsPage;
