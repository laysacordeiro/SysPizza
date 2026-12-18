import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { clearSession, expireSession, getToken, loadSession, readTokenExpiry, saveSession, SESSION_EXPIRED_EVENT } from './session.js';
import { queryClient } from '../lib/queryClient.js';

const AuthContext = createContext(null);
const MAX_TIMEOUT = 2 ** 31 - 1;

// eslint-disable-next-line react-refresh/only-export-components
export function homeFor(user) {
  if (!user) return '/entrar';
  return user.cargo === 'ADMIN' ? '/admin' : '/equipe';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSession);
  const [notice, setNotice] = useState('');

  // Qualquer 401 da API (ou o token vencendo) encerra a sessão aqui
  useEffect(() => {
    const onExpired = () => { queryClient.clear(); setUser(null); setNotice('Sua sessão expirou. Entre novamente.'); };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    const expiry = readTokenExpiry(getToken());
    if (!expiry) return undefined;
    const timer = setTimeout(expireSession, Math.min(MAX_TIMEOUT, Math.max(0, expiry - Date.now())));
    return () => clearTimeout(timer);
  }, [user]);

  const login = useCallback((token, nextUser) => { saveSession(token, nextUser); setNotice(''); setUser(nextUser); }, []);
  const logout = useCallback(() => { clearSession(); queryClient.clear(); setNotice(''); setUser(null); }, []);
  const value = useMemo(() => ({ user, notice, login, logout }), [user, notice, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth precisa estar dentro de <AuthProvider>');
  return context;
}
