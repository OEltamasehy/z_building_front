import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

/**
 * Empty (same-origin) by default: /api is forwarded to z_building_backend by the Vite dev
 * proxy (VITE_API_PROXY_TARGET), vercel.json rewrites or nginx.conf, so the browser never
 * makes a cross-origin call and the backend needs no CORS entry for this app. Set
 * VITE_API_URL only to call the API host directly (it must then allow this origin).
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export const ACCESS_KEY = 'zAdminAccess';
export const REFRESH_KEY = 'zAdminRefresh';
export const LOGIN_URL = '/api/v1/admin/auth/login/';
const REFRESH_URL = '/api/v1/auth/token/refresh/';
const AUTH_PATHS = [LOGIN_URL, REFRESH_URL];

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

let isRefreshing = false;
let failedQueue: Array<{ resolve: (token: string | null) => void; reject: (err: unknown) => void }> = [];

function processQueue(error: unknown, token: string | null) {
  failedQueue.forEach(({ resolve, reject }) => (error ? reject(error) : resolve(token)));
  failedQueue = [];
}

export function clearSession() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

function clearSessionAndRedirect() {
  clearSession();
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(ACCESS_KEY);
  const url = config.url ?? '';
  if (token && !AUTH_PATHS.some((p) => url.includes(p))) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Server messages (errors, validation) come back in the dashboard's language.
  config.headers['Accept-Language'] = localStorage.getItem('zAdminLang') === 'en' ? 'en' : 'ar';
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const isAuthCall = AUTH_PATHS.some((p) => (originalRequest?.url ?? '').includes(p));

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry && !isAuthCall) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token) => {
              if (token && originalRequest.headers) originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(api(originalRequest));
            },
            reject,
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;
      const refreshToken = localStorage.getItem(REFRESH_KEY);

      if (!refreshToken) {
        isRefreshing = false;
        clearSessionAndRedirect();
        return Promise.reject(error);
      }

      try {
        // Refresh tokens rotate: the answer carries a new refresh token, the old one is revoked.
        const { data } = await axios.post<{ access: string; refresh?: string }>(`${API_BASE_URL}${REFRESH_URL}`, {
          refresh: refreshToken,
        });
        localStorage.setItem(ACCESS_KEY, data.access);
        if (data.refresh) localStorage.setItem(REFRESH_KEY, data.refresh);
        if (originalRequest.headers) originalRequest.headers.Authorization = `Bearer ${data.access}`;
        processQueue(null, data.access);
        isRefreshing = false;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;
        clearSessionAndRedirect();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default api;

/** z_building_backend errors: `{ detail, code, request_id, field_errors?: { field: ["message"] } }`. */
export interface ApiErrorBody {
  detail?: unknown;
  code?: string;
  request_id?: string;
  field_errors?: Record<string, unknown>;
}

export function apiErrorBody(error: unknown): ApiErrorBody | undefined {
  return axios.isAxiosError(error) ? (error.response?.data as ApiErrorBody | undefined) : undefined;
}

export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  const data = apiErrorBody(error);
  if (data && typeof data === 'object') {
    const fields = data.field_errors;
    if (fields && typeof fields === 'object') {
      for (const value of Object.values(fields)) {
        if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
      }
    }
    if (typeof data.detail === 'string' && data.detail) return data.detail;
  }
  if (axios.isAxiosError(error) && !error.response) return 'Network error — the API could not be reached.';
  return fallback;
}

export function isForbiddenError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 403;
}

export function isNotFoundError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 404;
}
