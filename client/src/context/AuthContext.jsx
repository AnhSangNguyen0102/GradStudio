import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getStoredSession, saveStoredSession } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const initial = getStoredSession();
  const [token, setToken] = useState(initial?.token || null);
  const [user, setUser] = useState(initial?.user || null);
  const [loading, setLoading] = useState(Boolean(initial?.token));

  useEffect(() => {
    let active = true;
    if (!token) {
      setLoading(false);
      return undefined;
    }
    apiRequest('/api/auth/me', { token })
      .then((data) => {
        if (!active) return;
        if (data?.user) {
          setUser(data.user);
          saveStoredSession({ token, user: data.user });
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401) {
          setToken(null);
          setUser(null);
          saveStoredSession(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const login = useCallback(async (email, password) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      token: null,
      body: { email, password },
    });
    const session = { token: data.token, user: data.user };
    saveStoredSession(session);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    const currentToken = token;
    saveStoredSession(null);
    setToken(null);
    setUser(null);
    if (currentToken) {
      try {
        await apiRequest('/api/auth/logout', { method: 'POST', token: currentToken });
      } catch {
        // Local session is already cleared
      }
    }
  }, [token]);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
