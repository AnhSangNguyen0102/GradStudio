import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { BannerNotice } from '../components/StatePanel';
import { Button, Card, Field } from '../components';
import { useAuth } from '../context/AuthContext';
import { isSafeInternalPath, roleHomePath } from '../lib/api';
import './LoginPage.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { isAuthenticated, user, login } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Đăng nhập – GradStudio';
  }, []);

  if (isAuthenticated && user) {
    const rawNext = searchParams.get('next');
    const target = isSafeInternalPath(rawNext) ? rawNext : roleHomePath(user.role);
    return <Navigate to={target} replace />;
  }

  function validate() {
    const errs = {};
    const trimmed = email.trim();
    if (!trimmed || !EMAIL_RE.test(trimmed) || trimmed.length > 120) {
      errs.email = 'Vui lòng nhập email hợp lệ';
    }
    if (!password || password.length < 6 || password.length > 64) {
      errs.password = 'Mật khẩu phải từ 6 đến 64 ký tự';
    }
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setFormError('');
    const errs = validate();
    if (Object.keys(errs).length) {
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      const signedInUser = await login(email.trim(), password);
      const rawNext = searchParams.get('next');
      const target = isSafeInternalPath(rawNext) ? rawNext : roleHomePath(signedInUser.role);
      navigate(target, { replace: true });
    } catch (err) {
      setFieldErrors(err?.fields || {});
      setFormError(err?.message || 'Không thể đăng nhập lúc này.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <section className="login-wrap" aria-labelledby="login-heading">
        <Card variant="paper" torn>
          <h1 id="login-heading" style={{ marginBottom: 'var(--space-8)' }}>
            Đăng nhập GradStudio
          </h1>
          <p style={{ color: 'var(--color-text-muted)' }}>
            Đăng nhập bằng tài khoản của bạn để xem lịch chụp, nhắc lịch, công việc hoặc gallery
            ảnh.
          </p>

          {formError && (
            <div style={{ marginTop: 'var(--space-16)' }}>
              <BannerNotice variant="error" title="Đăng nhập chưa thành công" message={formError} />
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <Field
              id="login-email"
              label="Email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
              placeholder="name@gradstudio.test"
            />

            <Field
              id="login-password"
              label="Mật khẩu"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
            />

            <div>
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
