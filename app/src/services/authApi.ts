import { apiClient, setAccessToken } from './apiClient';
import type { User } from '../types';

type Session = { user: User; accessToken: string; expiresIn: number };
export type VerificationResponse = { message: string; resendAfterSeconds: number; delivery: 'accepted' | 'failed' | 'requested' };
export type RegisterInput = { name: string; email: string; password: string };

export const authApi = {
  me: () => apiClient<User>('auth/me'),
  getMe: () => apiClient<User>('auth/me'),
  getProfile: () => apiClient<User>('account'),
  updateProfile: (body: { name: string }) => apiClient<User>('account/profile', { method: 'PATCH', body }),
  login: async (email: string, password: string) => {
    const session = await apiClient<Session>('auth/login', { method: 'POST', body: { email, password }, auth: false });
    await setAccessToken(session.accessToken);
    return session.user;
  },
  register: (payload: RegisterInput) => apiClient<VerificationResponse>('auth/register', { method: 'POST', body: payload, auth: false, timeoutMs: 30_000 }),
  resendActivation: (email: string) => apiClient<VerificationResponse>('auth/resend-activation', { method: 'POST', body: { email }, auth: false, timeoutMs: 30_000 }),
  verifyEmail: (token: string) => apiClient<{ message: string }>('auth/verify-email', { method: 'POST', body: { token }, auth: false }),
  logout: async () => { try { await apiClient('auth/logout', { method: 'POST' }); } finally { await setAccessToken(null); } },
};
