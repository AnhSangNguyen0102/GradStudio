import { startTransition, useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api, ApiError, registerAuthHandlers } from '../api/client';
import { AuthContext, getLandingPath } from './authShared';

const STORAGE_KEY = 'gradstudio_auth';

function readStoredAuth() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { token: null, user: null };
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.token === 'string' && parsed.user?.id && parsed.user?.role) {
      return { token: parsed.token, user: parsed.user };
    }
  } catch {
    // Ignore malformed storage entries and start signed out
  }
  return { token: null, user: null };
}

function writeStoredAuth(token, user) {
  try {
    if (token && user) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Provides signed-in user, bearer token, and login/logout actions across the app.
 */
export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [initial] = useState(() => readStoredAuth());
  const [token, setToken] = useState(initial.token);
  const [user, setUser] = useState(initial.user);
  const [isLoading, setIsLoading] = useState(Boolean(initial.token));
  const [authMessage, setAuthMessage] = useState('');

  const tokenRef = useRef(token);
  const locationRef = useRef(location);

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  useEffect(() => {
    locationRef.current = location;
  }, [location]);

  const clearSession = useCallback(() => {
    tokenRef.current = null;
    setToken(null);
    setUser(null);
    writeStoredAuth(null, null);
  }, []);

  const clearAuthMessage = useCallback(() => {
    setAuthMessage('');
  }, []);

  const handleUnauthorized = useCallback(
    (message) => {
      const notice = message || 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
      clearSession();
      setAuthMessage(notice);
      const cur = locationRef.current;
      if (cur.pathname !== '/login') {
        const from = `${cur.pathname}${cur.search}${cur.hash}`;
        navigate('/login', { replace: true, state: { from, authMessage: notice } });
      }
    },
    [clearSession, navigate],
  );

  useEffect(() => {
    registerAuthHandlers({
      getToken: () => tokenRef.current,
      onUnauthorized: handleUnauthorized,
    });
  }, [handleUnauthorized]);

  useEffect(() => {
    if (!initial.token) {
      return undefined;
    }

    let active = true;
    api
      .get('/auth/me', { skipAuthRedirect: true })
      .then((data) => {
        if (!active) return;
        if (data?.user) {
          setUser(data.user);
          writeStoredAuth(initial.token, data.user);
        }
      })
      .catch((err) => {
        if (!active) return;
        // Clear session only when token is rejected; keep cached user on 500/network so
        // protected pages still render and offer Retry in MOCK_MODE=error.
        if (err instanceof ApiError && err.status === 401) {
          const notice = err.message || 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
          clearSession();
          setAuthMessage(notice);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [clearSession, initial.token]);

  const login = useCallback(async ({ email, password }) => {
    const data = await api.post('/auth/login', { email, password }, { skipAuthRedirect: true });
    tokenRef.current = data.token;
    setToken(data.token);
    setUser(data.user);
    setAuthMessage('');
    writeStoredAuth(data.token, data.user);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (tokenRef.current) {
        await api.post('/auth/logout', undefined, { skipAuthRedirect: true });
      }
    } catch {
      // Clear local session even if mock is in error mode
    } finally {
      tokenRef.current = null;
      writeStoredAuth(null, null);
      setAuthMessage('');
      startTransition(() => {
        navigate('/login', { replace: true, state: null });
        setToken(null);
        setUser(null);
      });
    }
  }, [navigate]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isLoading,
        authMessage,
        clearAuthMessage,
        login,
        logout,
        getLandingPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
