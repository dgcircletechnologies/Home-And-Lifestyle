import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { authApi, type RegisterInput, type VerificationResponse } from '../services/authApi';
import { ApiError, getAccessToken, setAccessToken, setUnauthorizedHandler } from '../services/apiClient';
import type { User } from '../types';

type PostLoginHandler = () => Promise<void>;
type AuthValue = {
  user: User | null;
  isAuthenticated: boolean;
  isRestoring: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: RegisterInput) => Promise<VerificationResponse>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
  registerPostLoginHandler: (handler: PostLoginHandler) => () => void;
};

const Context = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);
  const postLogin = useRef<PostLoginHandler | null>(null);
  const epoch = useRef(0);

  const clearSession = useCallback(async () => {
    epoch.current += 1;
    setUser(null);
    await setAccessToken(null);
  }, []);

  useEffect(() => {
    let active = true;
    setUnauthorizedHandler(clearSession);
    void (async () => {
      const restoreEpoch = epoch.current;
      try {
        if (await getAccessToken()) {
          const restored = await authApi.getMe();
          if (active && epoch.current === restoreEpoch) setUser(restored);
        }
      } catch (error) {
        console.warn('Could not restore session:', error);
        if (active && epoch.current === restoreEpoch) {
          setUser(null);
          if (error instanceof ApiError && error.status === 401) await clearSession();
        }
      } finally {
        if (active) setIsRestoring(false);
      }
    })();
    return () => { active = false; setUnauthorizedHandler(null); };
  }, [clearSession]);

  const login = useCallback(async (email: string, password: string) => {
    const next = await authApi.login(email, password);
    const currentEpoch = epoch.current;
    if (postLogin.current) {
      try { await postLogin.current(); }
      catch (error) { console.warn('Guest cart merge will be retried:', error); }
    }
    if (epoch.current !== currentEpoch || !await getAccessToken()) throw new Error('Session expired during sign in. Please try again.');
    setUser(next);
    return next;
  }, []);

  const logout = useCallback(async () => {
    try { await authApi.logout(); }
    finally { await clearSession(); }
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    if (!await getAccessToken()) { setUser(null); return null; }
    const next = await authApi.getMe();
    setUser(next);
    return next;
  }, []);

  const registerPostLoginHandler = useCallback((handler: PostLoginHandler) => {
    postLogin.current = handler;
    return () => { if (postLogin.current === handler) postLogin.current = null; };
  }, []);

  return <Context.Provider value={{ user, isAuthenticated: !!user, isRestoring, login,
    register: authApi.register, logout, refreshUser, registerPostLoginHandler }}>{children}</Context.Provider>;
}

export function useAuth() {
  const value = useContext(Context);
  if (!value) throw new Error('AuthProvider is missing');
  return value;
}
