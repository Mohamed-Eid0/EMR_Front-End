import axios from 'axios';
import i18n from '../i18n';
import { isLoggedIn, useAuthStore } from '../stores/authStore';
import { getActiveBranch } from '../stores/uiStore';

/* Auth transport: httpOnly cookies.

   There is no token in JavaScript to attach — the browser sends `emr_access`
   automatically because every instance below sets `withCredentials: true`.
   What we DO have to send by hand is the CSRF token, since automatic cookie
   attachment is exactly what makes CSRF possible. The backend sets a readable
   `csrftoken` cookie; we echo it back in `X-CSRFToken` on every unsafe method.

   VITE_API_BASE_URL empty (the production default) means "same origin" — the
   SPA and API are served from one host behind nginx, so a relative base is
   correct and no CORS is involved at all. */
const RAW_BASE = import.meta.env.VITE_API_BASE_URL;
const ORIGIN = (RAW_BASE === undefined ? 'http://localhost:8000' : RAW_BASE).replace(/\/+$/, '');
const BASE_URL = `${ORIGIN}/api/v1`;

const UNSAFE_METHODS = ['post', 'put', 'patch', 'delete'];

export function getCookie(name) {
  if (typeof document === 'undefined') return null;
  // Parsed by splitting rather than by regex: a cookie name interpolated into
  // a pattern would need escaping, and the split is easier to read anyway.
  for (const part of document.cookie.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() === name) {
      return decodeURIComponent(part.slice(eq + 1).trim());
    }
  }
  return null;
}

const getCsrfToken = () => getCookie('csrftoken');

export const apiClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

/* Separate instance for the refresh call. It must never pass through the
   response interceptor below, or a failing refresh would recurse into itself. */
const authClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

function attachCommonHeaders(config) {
  if (UNSAFE_METHODS.includes((config.method || 'get').toLowerCase())) {
    const csrf = getCsrfToken();
    if (csrf) config.headers['X-CSRFToken'] = csrf;
  }

  const branch = getActiveBranch();
  if (branch) config.headers['X-Active-Branch'] = branch;

  config.headers['Accept-Language'] = i18n.language || 'ar';
  return config;
}

apiClient.interceptors.request.use(attachCommonHeaders);
authClient.interceptors.request.use(attachCommonHeaders);

/* Primes the csrftoken cookie. Must be awaited before the first unsafe request
   of a session (i.e. login) — on a cold visit no cookie exists yet. */
export async function ensureCsrfToken() {
  if (getCsrfToken()) return getCsrfToken();
  try {
    const res = await authClient.get('/auth/csrf/');
    return res.data?.csrftoken || getCsrfToken();
  } catch {
    return null;
  }
}

/* Single-flight refresh — protects against the 401 stampede when several
   requests fire while the access token is dead. The refresh token itself is in
   an httpOnly cookie scoped to /api/v1/auth/, so there is no body to send. */
let refreshPromise = null;

async function performRefresh() {
  await ensureCsrfToken();
  await authClient.post('/auth/refresh/');
  // New cookies are already set by the response; nothing to store client-side.
  return true;
}

/* Hard redirect for a session that DIED mid-use (expired refresh, revoked
   account). Deliberately skipped when no user was ever loaded: on a cold visit
   the boot /auth/me/ legitimately 401s, and redirecting there would throw away
   the SPA boot with a full page reload on every first visit. In that case
   ProtectedRoute renders <Navigate to="/login"> client-side instead. */
function redirectToLogin() {
  if (typeof window === 'undefined') return;
  if (!isLoggedIn()) return;
  if (window.location.pathname.startsWith('/login')) return;
  const next = encodeURIComponent(window.location.pathname + window.location.search);
  window.location.href = `/login?next=${next}`;
}

apiClient.interceptors.response.use(
  (r) => r,
  async (error) => {
    const status = error?.response?.status;
    const original = error?.config;

    const url = original?.url || '';
    const isAuthFlow =
      url.includes('/auth/login') ||
      url.includes('/auth/refresh') ||
      url.includes('/auth/logout') ||
      url.includes('/auth/csrf');

    if (status === 401 && original && !original._retry && !isAuthFlow) {
      original._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = performRefresh().finally(() => {
            refreshPromise = null;
          });
        }
        await refreshPromise;
        return apiClient(original);
      } catch {
        useAuthStore.getState().clear();
        redirectToLogin();
        return Promise.reject(normalizeError(error));
      }
    }

    /* A 403 on an unsafe request usually means the CSRF cookie rotated or
       expired underneath us (server restart, session rotation). Re-prime it and
       retry once; a genuine permission denial fails again and falls through.

       The message lives at data.error.message: this API runs a custom
       EXCEPTION_HANDLER (apps/common/exceptions.py) that wraps every error in
       an envelope, so DRF's flat `data.detail` is never present. Verified
       against a live 403:
         {"error": {"type": "permission_denied",
                    "message": "CSRF Failed: CSRF token missing.", ...}} */
    const errText = `${error?.response?.data?.error?.message || ''} ${
      error?.response?.data?.detail || ''
    }`.toLowerCase();

    if (
      status === 403 &&
      original &&
      !original._csrfRetry &&
      UNSAFE_METHODS.includes((original.method || 'get').toLowerCase()) &&
      errText.includes('csrf')
    ) {
      original._csrfRetry = true;
      const token = await ensureCsrfToken();
      if (token) {
        original.headers['X-CSRFToken'] = token;
        return apiClient(original);
      }
    }

    return Promise.reject(normalizeError(error));
  },
);

export { authClient };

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
