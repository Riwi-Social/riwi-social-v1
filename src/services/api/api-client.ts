import type { ApiErrorPayload } from '@/shared/types/api.types';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';

const API_BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:3000/api/v1';

export class ApiClientError extends Error {
  statusCode: number;
  details?: ApiErrorPayload;

  constructor(statusCode: number, message: string, details?: ApiErrorPayload) {
    super(message);
    this.name = 'ApiClientError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  skipAuth?: boolean;
  /** Overrides VITE_API_URL, e.g. for the simulated HU-12 backend. */
  baseUrl?: string;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, skipAuth = false, baseUrl = API_BASE_URL, ...rest } = options;
  const token = useAuthStore.getState().accessToken;

  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has('Content-Type') && body !== undefined && !(body instanceof FormData)) {
    requestHeaders.set('Content-Type', 'application/json');
  }
  if (!skipAuth && token) {
    requestHeaders.set('Authorization', `Bearer ${token}`);
  }

  const normalizedPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const response = await fetch(`${baseUrl}${normalizedPath}`, {
    ...rest,
    headers: requestHeaders,
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';
  const data: unknown = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const payload = typeof data === 'object' && data !== null ? (data as ApiErrorPayload) : undefined;
    const message = Array.isArray(payload?.message)
      ? payload.message.join(', ')
      : payload?.message ?? 'Ocurrió un error al comunicarse con el servidor.';

    if (response.status === 401 && !skipAuth) {
      useAuthStore.getState().clearSession();
      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
        window.location.assign('/login');
      }
    } else if (response.status === 403) {
      useUiStore.getState().showToast(message || 'No tienes permisos para realizar esta acción.', 'error');
    }

    throw new ApiClientError(response.status, message, payload);
  }

  return data as T;
}

export const apiClient = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'GET' }),
  post: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'POST', body }),
  patch: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'PATCH', body }),
  delete: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'DELETE' }),
};
