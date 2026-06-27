import { create } from 'zustand';

/* Auth state lives in Zustand so the Axios interceptors can read tokens
   without a React Hook. The access token is in-memory only; the refresh
   token is persisted to localStorage (httpOnly cookie is preferred — see
   doc 03 §1.1 — but for SPA dev parity we fall back to localStorage). */

const REFRESH_KEY = 'emr_refresh_token';

const readPersistedRefresh = () => {
  try {
    return localStorage.getItem(REFRESH_KEY) || null;
  } catch {
    return null;
  }
};

export const useAuthStore = create((set, get) => ({
  accessToken: null,
  refreshToken: readPersistedRefresh(),
  user: null,
  isLoading: true,
  mustChangePassword: false,

  setTokens: ({ access, refresh }) => {
    if (refresh) {
      try { localStorage.setItem(REFRESH_KEY, refresh); } catch { /* ignore */ }
    }
    set({ accessToken: access ?? get().accessToken, refreshToken: refresh ?? get().refreshToken });
  },

  setUser: (user) => set({ user }),
  setMustChangePassword: (v) => set({ mustChangePassword: !!v }),
  setLoading: (v) => set({ isLoading: !!v }),

  clear: () => {
    try { localStorage.removeItem(REFRESH_KEY); } catch { /* ignore */ }
    set({ accessToken: null, refreshToken: null, user: null, mustChangePassword: false });
  },
}));

export const getAccessToken = () => useAuthStore.getState().accessToken;
export const getRefreshToken = () => useAuthStore.getState().refreshToken;
