import { useCallback, useEffect, useState } from 'react';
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
} from '../../components';
import './SuperadminAccountsPage.css';

const ROLE_LABELS = {
  admin: 'Quản lý studio (admin)',
  staff: 'Nhân viên (staff)',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * G11 Superadmin admin & staff accounts screen (/superadmin/accounts).
 * Uses GET /api/admin/accounts and POST /api/admin/accounts from docs/api/10-admin.md.
 */
export function SuperadminAccountsPage() {
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('admin');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const retryLoad = useCallback(() => {
    setLoading(true);
    setLoadError('');
    setReloadKey((k) => k + 1);
  }, []);

  function handleFilterChange(nextFilter) {
    if (nextFilter === roleFilter) return;
    setRoleFilter(nextFilter);
    setLoading(true);
    setLoadError('');
  }

  useEffect(() => {
    let active = true;
    const query =
      roleFilter === 'admin' || roleFilter === 'staff'
        ? `?role=${encodeURIComponent(roleFilter)}`
        : '';

    api
      .get(`/admin/accounts${query}`)
      .then((data) => {
        if (!active) return;
        setAccounts(Array.isArray(data?.accounts) ? data.accounts : []);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError) {
          setLoadError(err.message);
        } else {
          setLoadError('Không thể tải danh sách tài khoản. Vui lòng thử lại.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [roleFilter, reloadKey]);

  function validateClient() {
    const errors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      errors.name = 'Họ tên phải từ 2 đến 80 ký tự';
    }
    if (!trimmedEmail || trimmedEmail.length > 120 || !EMAIL_RE.test(trimmedEmail)) {
      errors.email = 'Email không đúng định dạng';
    }
    if (!['admin', 'staff'].includes(role)) {
      errors.role = 'Vai trò chỉ chấp nhận admin hoặc staff';
    }
    if (password.length < 8 || password.length > 64) {
      errors.password = 'Mật khẩu phải từ 8 đến 64 ký tự';
    }
    return errors;
  }

  function clearFieldError(fieldName) {
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => ({ ...prev, [fieldName]: '' }));
    }
    if (submitError) setSubmitError('');
    if (successMessage) setSuccessMessage('');
  }

  async function handleCreate(event) {
    event.preventDefault();
    if (submitting) return;

    const errors = validateClient();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError('');
      setSuccessMessage('');
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setSubmitError('');
    setSuccessMessage('');

    try {
      const res = await api.post('/admin/accounts', {
        name: name.trim(),
        email: email.trim(),
        role,
        password,
      });

      const created = res?.account;
      if (created && (roleFilter === 'ALL' || roleFilter === created.role)) {
        setAccounts((prev) => [...prev, created]);
      }
      setName('');
      setEmail('');
      setRole('admin');
      setPassword('');
      setSuccessMessage(
        created ? `Đã tạo tài khoản ${created.name} (${created.email}).` : 'Đã tạo tài khoản mới.',
      );
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fields) {
          setFieldErrors(err.fields);
        }
        setSubmitError(err.message);
      } else {
        setSubmitError('Không thể tạo tài khoản. Vui lòng thử lại.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <div className="accounts-page pa2-studio">
        <header className="accounts-page__header">
          <div>
            <p className="accounts-page__eyebrow pa2-eyebrow">Superadmin / Tài khoản quản trị</p>
            <h1>Quản lý tài khoản quản trị</h1>
          </div>
          <p className="accounts-page__subtitle">
            Xem danh sách và tạo mới tài khoản quản lý (admin) hoặc nhân viên (staff).
          </p>
        </header>

        <div className="accounts-layout">
          {/* Left / List */}
          <section aria-labelledby="accounts-list-heading" className="accounts-list-section">
            <div className="accounts-toolbar">
              <h2 id="accounts-list-heading">Danh sách tài khoản</h2>
              <div className="accounts-filters" role="group" aria-label="Lọc theo vai trò">
                <button
                  type="button"
                  className={`accounts-filter-btn pa2-filter ${roleFilter === 'ALL' ? 'is-active' : ''}`}
                  onClick={() => handleFilterChange('ALL')}
                >
                  Tất cả
                </button>
                <button
                  type="button"
                  className={`accounts-filter-btn pa2-filter ${roleFilter === 'admin' ? 'is-active' : ''}`}
                  onClick={() => handleFilterChange('admin')}
                >
                  Quản lý (admin)
                </button>
                <button
                  type="button"
                  className={`accounts-filter-btn pa2-filter ${roleFilter === 'staff' ? 'is-active' : ''}`}
                  onClick={() => handleFilterChange('staff')}
                >
                  Nhân viên (staff)
                </button>
              </div>
            </div>

            {loading ? (
              <Loading label="Đang tải danh sách tài khoản…" />
            ) : loadError ? (
              <ErrorState
                title="Không thể tải danh sách tài khoản"
                message={loadError}
                onRetry={retryLoad}
              />
            ) : accounts.length === 0 ? (
              <EmptyState
                title="Chưa có tài khoản phù hợp"
                message="Không có tài khoản quản lý hoặc nhân viên nào trong danh sách."
              />
            ) : (
              <div className="accounts-grid">
                {accounts.map((acc) => (
                  <Card key={acc.id} variant="paper" className="account-card">
                    <div className="account-card__top">
                      <div className="pa2-person">
                        <span className="pa2-avatar" aria-hidden="true">
                          {acc.name ? acc.name.trim().charAt(0).toUpperCase() : '?'}
                        </span>
                        <h3 className="account-card__name">{acc.name}</h3>
                      </div>
                      <Badge variant={acc.role === 'admin' ? 'highlight' : 'default'}>
                        {ROLE_LABELS[acc.role] || acc.role}
                      </Badge>
                    </div>
                    <p className="account-card__email">{acc.email}</p>
                    <p className="account-card__status">
                      <span aria-hidden="true">{acc.isActive ? '✓' : '✕'}</span>{' '}
                      <span>{acc.isActive ? 'Đang hoạt động' : 'Ngưng hoạt động'}</span>
                    </p>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* Right / Create Form */}
          <section aria-labelledby="accounts-create-heading" className="accounts-form-section">
            <Card variant="kraft" className="accounts-form-card">
              <div className="pa2-tape" aria-hidden="true" />
              <h2 id="accounts-create-heading">Tạo tài khoản mới</h2>

              {successMessage ? (
                <div className="accounts-success" role="status">
                  <span aria-hidden="true">✓</span>
                  <span>{successMessage}</span>
                </div>
              ) : null}

              {submitError ? (
                <ErrorState title="Tạo tài khoản chưa thành công" message={submitError} />
              ) : null}

              <form onSubmit={handleCreate} noValidate className="accounts-form">
                <Field
                  id="acc-name"
                  name="name"
                  label="Họ và tên"
                  required
                  placeholder="Ví dụ: Lan"
                  hint="Từ 2 đến 80 ký tự."
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError('name');
                  }}
                  error={fieldErrors.name}
                />

                <Field
                  id="acc-email"
                  name="email"
                  type="email"
                  label="Email"
                  required
                  placeholder="lan.admin@gradstudio.test"
                  hint="Email duy nhất, tối đa 120 ký tự."
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  error={fieldErrors.email}
                />

                <div className={`field ${fieldErrors.role ? 'field--error' : ''}`}>
                  <label htmlFor="acc-role" className="field__label">
                    Vai trò
                    <span className="field__required" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <select
                    id="acc-role"
                    name="role"
                    required
                    value={role}
                    aria-invalid={Boolean(fieldErrors.role)}
                    aria-describedby={fieldErrors.role ? 'acc-role-error' : undefined}
                    className="field__input"
                    onChange={(e) => {
                      setRole(e.target.value);
                      clearFieldError('role');
                    }}
                  >
                    <option value="admin">Quản lý studio (admin)</option>
                    <option value="staff">Nhân viên (staff)</option>
                  </select>
                  {fieldErrors.role ? (
                    <div id="acc-role-error" className="field__error" role="alert">
                      <span>{fieldErrors.role}</span>
                    </div>
                  ) : null}
                </div>

                <Field
                  id="acc-password"
                  name="password"
                  type="password"
                  label="Mật khẩu"
                  required
                  hint="Từ 8 đến 64 ký tự."
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError('password');
                  }}
                  error={fieldErrors.password}
                />

                <Button type="submit" variant="primary" disabled={submitting}>
                  {submitting ? 'Đang tạo tài khoản…' : 'Tạo tài khoản'}
                </Button>
              </form>
            </Card>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

export default SuperadminAccountsPage;
