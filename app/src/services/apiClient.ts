import * as SecureStore from 'expo-secure-store';
import { env } from '../config/env';

// Keep the original key so credentials from the scaffold remain readable.
const TOKEN_KEY = 'access-token';
const DEFAULT_TIMEOUT_MS = 15_000;

type ErrorFields = Record<string, string[]>;
type UnauthorizedHandler = (error: ApiError) => void | Promise<void>;
let unauthorizedHandler: UnauthorizedHandler | null = null;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly fields: ErrorFields = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  unauthorizedHandler = handler;
}

export async function setAccessToken(token: string | null): Promise<void> {
  if (token === null) await SecureStore.deleteItemAsync(TOKEN_KEY);
  else await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export function getAccessToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export type ApiRequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  auth?: boolean;
  timeoutMs?: number;
  signal?: AbortSignal;
  headers?: Record<string, string>;
};

function endpoint(path: string): string {
  const clean = path.replace(/^\//, '');
  const route = clean.split('?')[0];
  if (!/^[a-z][a-z0-9/-]*$/i.test(route) || clean.includes('#') || clean.includes('..')) {
    throw new ApiError(0, 'INVALID_ENDPOINT', 'Invalid API endpoint.');
  }
  return `${env.apiBaseUrl}/${clean}`;
}

function parseError(status: number, payload: unknown): ApiError {
  const outer = payload && typeof payload === 'object' ? payload as Record<string, unknown> : {};
  const detail = outer.error && typeof outer.error === 'object' ? outer.error as Record<string, unknown> : outer;
  const fields = detail.fields && typeof detail.fields === 'object' && !Array.isArray(detail.fields)
    ? detail.fields as ErrorFields : {};
  const message = typeof detail.message === 'string' ? detail.message : 'Request failed. Please try again.';
  const code = typeof detail.code === 'string' ? detail.code : 'REQUEST_FAILED';
  return new ApiError(status, code, message, fields);
}

export async function apiClient<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true, timeoutMs = DEFAULT_TIMEOUT_MS, signal, headers: extraHeaders } = options;
  const url = endpoint(path);
  const token = auth ? await getAccessToken() : null;
  const headers: Record<string, string> = { ...extraHeaders, 'X-CSRF-Protection': '1' };
  const multipart = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body !== undefined && !multipart) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort, { once: true });
  if (signal?.aborted) controller.abort();

  let response: Response;
  let raw: string;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : multipart ? body as FormData : JSON.stringify(body),
      credentials: 'omit',
      signal: controller.signal,
    });
    raw = await response.text();
  } catch {
    if (timedOut) throw new ApiError(0, 'REQUEST_TIMEOUT', 'The request took too long. Please try again.');
    if (signal?.aborted) throw new ApiError(0, 'REQUEST_ABORTED', 'Request cancelled.');
    throw new ApiError(0, 'NETWORK_ERROR', 'Unable to connect. Check your connection and try again.');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }

  let payload: unknown;
  try { payload = raw ? JSON.parse(raw) : undefined; } catch { payload = undefined; }
  if (response.ok) return payload as T;
  const error = parseError(response.status, payload);
  if (response.status === 401 && token && unauthorizedHandler) {
    try { await unauthorizedHandler(error); } catch { /* Keep the original API error. */ }
  }
  throw error;
}

export const api = {
  get: <T>(path: string, options?: Omit<ApiRequestOptions, 'method' | 'body'>) => apiClient<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: Omit<ApiRequestOptions, 'method' | 'body'>) => apiClient<T>(path, { ...options, method: 'POST', body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<ApiRequestOptions, 'method' | 'body'>) => apiClient<T>(path, { ...options, method: 'PATCH', body }),
  put: <T>(path: string, body?: unknown, options?: Omit<ApiRequestOptions, 'method' | 'body'>) => apiClient<T>(path, { ...options, method: 'PUT', body }),
  delete: <T>(path: string, options?: Omit<ApiRequestOptions, 'method' | 'body'>) => apiClient<T>(path, { ...options, method: 'DELETE' }),
};
