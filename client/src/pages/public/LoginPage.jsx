import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ApiError } from '../../api/client';
import { AppShell, Button, Card, ErrorState, Field, Loading } from '../../components';
import { useAuth } from '../../context/useAuth';
import './LoginPage.css';

/**
 * G2 Sign-in page using POST /api/auth/login and returning to the original route.
 */
export function LoginPage() {
  const { isAuthenticated, isLoading, user, authMessage, clearAuthMessage, login, getLandingPath } =
    useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const sessionMessage = location.state?.authMessage || authMessage;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isLoading) {
    return (
      <AppShell>
        <section aria-label="Đang kiểm tra phiên đăng nhập" className="login-page">
          <Loading label="Đang kiểm tra phiên đăng nhập…" />
        </section>
      </AppShell>
    );
  }

  if (isAuthenticated && user) {
    return <Navigate to={from || getLandingPath(user.role)} replace />;
  }

  function validateClient() {
    const errors = {};
    const trimmedEmail = email.trim();
    if (
      !trimmedEmail ||
      trimmedEmail.length > 120 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
    ) {
      errors.email = 'Email không đúng định dạng';
    }
    if (!password || password.length < 6 || password.length > 64) {
      errors.password = 'Mật khẩu phải từ 6 đến 64 ký tự';
    }
    return errors;
  }

  function handleEmailChange(event) {
    setEmail(event.target.value);
    if (fieldErrors.email) {
      setFieldErrors((prev) => ({ ...prev, email: '' }));
    }
    if (submitError) setSubmitError('');
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value);
    if (fieldErrors.password) {
      setFieldErrors((prev) => ({ ...prev, password: '' }));
    }
    if (submitError) setSubmitError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const errors = validateClient();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError('');
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setSubmitError('');
    clearAuthMessage();

    try {
      const data = await login({ email: email.trim(), password });
      const target = from || getLandingPath(data.user.role);
      navigate(target, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fields) {
          setFieldErrors(err.fields);
        }
        setSubmitError(err.message);
      } else {
        setSubmitError('Không thể đăng nhập. Vui lòng thử lại.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <section aria-labelledby="login-title" className="login-page pa2-studio">
        <Card variant="paper" className="login-card">
          <div className="pa2-tape" aria-hidden="true" />
          <div className="pa2-tape pa2-tape--pink" aria-hidden="true" />
          <div className="login-card__intro">
            <p className="pa2-eyebrow">Tài khoản GradStudio</p>
            <h1 id="login-title">Đăng nhập GradStudio</h1>
            <p className="login-card__subtitle">
              Đăng nhập bằng tài khoản của bạn để tiếp tục đặt lịch, tư vấn hoặc quản lý studio.
            </p>
          </div>

          {submitError ? (
            <ErrorState title="Đăng nhập chưa thành công" message={submitError} />
          ) : sessionMessage ? (
            <ErrorState title="Phiên đăng nhập đã hết hạn" message={sessionMessage} />
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="login-form">
            <Field
              id="login-email"
              name="email"
              type="email"
              label="Email"
              required
              autoComplete="email"
              placeholder="linh@gradstudio.test"
              hint="Địa chỉ email hợp lệ, tối đa 120 ký tự."
              value={email}
              onChange={handleEmailChange}
              error={fieldErrors.email}
            />

            <Field
              id="login-password"
              name="password"
              type="password"
              label="Mật khẩu"
              required
              autoComplete="current-password"
              hint="Mật khẩu dài từ 6 đến 64 ký tự."
              value={password}
              onChange={handlePasswordChange}
              error={fieldErrors.password}
            />

            <div className="login-form__actions">
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
              </Button>
            </div>
          </form>
        </Card>
      </section>
    </AppShell>
  );
}

export default LoginPage;
