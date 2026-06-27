import axios from 'axios';
import i18n from '../i18n';
import { getAccessToken, getRefreshToken, useAuthStore } from '../stores/authStore';
import { getActiveBranch } from '../stores/uiStore';

const BASE_URL =
  (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '') +
  '/api/v1';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: false,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const branch = getActiveBranch();
  if (branch) {
    config.headers['X-Active-Branch'] = branch;
  }

  config.headers['Accept-Language'] = i18n.language || 'ar';
  return config;
});

/* Single-flight refresh — protects against the 401 stampede when several
   requests fire while the access token is dead. */
let refreshPromise = null;

async function performRefresh() {
  const refresh = getRefreshToken();
  if (!refresh) throw new Error('no_refresh_token');

  const res = await axios.post(`${BASE_URL}/auth/refresh/`, { refresh });
  const access = res.data?.access;
  const newRefresh = res.data?.refresh ?? null;
  if (!access) throw new Error('no_access_in_refresh');

  useAuthStore.getState().setTokens({ access, refresh: newRefresh });
  return access;
}

apiClient.interceptors.response.use(
  (r) => r,
  async (error) => {
    const status = error?.response?.status;
    const original = error?.config;

    const url = original?.url || '';
    const isAuthFlow =
      url.includes('/auth/login') || url.includes('/auth/refresh') || url.includes('/auth/logout');

    if (status === 401 && original && !original._retry && !isAuthFlow) {
      original._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = performRefresh().finally(() => {
            refreshPromise = null;
          });
        }
        const newAccess = await refreshPromise;
        original.headers.Authorization = `Bearer ${newAccess}`;
        return apiClient(original);
      } catch {
        useAuthStore.getState().clear();
        if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
          window.location.href = '/login';
        }
        return Promise.reject(normalizeError(error));
      }
    }

    return Promise.reject(normalizeError(error));
  },
);

/* Normalize the backend error envelope into a stable ApiError shape:
   { type, message, code, fields, status }.
   Backend convention (doc BE common):
     { error: { code, message, fields?: {field: [code]} } }
   We tolerate flat DRF errors too. */
export function normalizeError(error) {
  if (!error) {
    return { type: 'unknown', message: '', code: 'unknown', fields: {}, status: 0 };
  }

  if (error.response === undefined) {
    return {
      type: 'network',
      message: error.message || 'Network error',
      code: 'network',
      fields: {},
      status: 0,
    };
  }

  const { status, data } = error.response;

  // Preferred envelope shape
  if (data && typeof data === 'object' && data.error && typeof data.error === 'object') {
    const e = data.error;
    return {
      type: typeFromStatus(status),
      message: e.message || '',
      code: e.code || `http_${status}`,
      fields: e.fields || {},
      status,
    };
  }

  // DRF flat shape
  if (data && typeof data === 'object') {
    if (data.detail) {
      return {
        type: typeFromStatus(status),
        message: String(data.detail),
        code: data.code || `http_${status}`,
        fields: {},
        status,
      };
    }
    const fields = {};
    Object.entries(data).forEach(([k, v]) => {
      if (Array.isArray(v)) fields[k] = v.map((x) => (typeof x === 'string' ? x : x?.code || ''));
    });
    return {
      type: typeFromStatus(status),
      message: '',
      code: `http_${status}`,
      fields,
      status,
    };
  }

  return {
    type: typeFromStatus(status),
    message: String(data || ''),
    code: `http_${status}`,
    fields: {},
    status,
  };
}

function typeFromStatus(s) {
  if (!s) return 'unknown';
  if (s === 401) return 'auth';
  if (s === 403) return 'forbidden';
  if (s === 404) return 'not_found';
  if (s === 409) return 'conflict';
  if (s === 422 || s === 400) return 'validation';
  if (s >= 500) return 'server';
  return 'http';
}

export default apiClient;
