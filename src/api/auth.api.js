import apiClient, { ensureCsrfToken } from './client';

export const authApi = {
  /* Primes the csrftoken cookie. Awaited before login: on a cold visit the
     cookie does not exist yet and the POST would be rejected as CSRF-failed. */
  csrf: () => ensureCsrfToken(),

  /* Returns { user, must_change_password }. The JWT pair is delivered as
     httpOnly cookies in the Set-Cookie headers, never in this body. */
  login: async (credentials) => {
    await ensureCsrfToken();
    const r = await apiClient.post('/auth/login/', credentials);
    return r.data;
  },

  /* Blacklists the refresh token server-side and clears both cookies. */
  logout: () => apiClient.post('/auth/logout/').then((r) => r.data),

  me: () => apiClient.get('/auth/me/').then((r) => r.data),

  changeOwnPassword: (payload) =>
    apiClient.post('/users/me/change-password/', payload).then((r) => r.data),
};
