import { create } from 'zustand';

/* Auth state.

   Tokens are NOT here and never touch JavaScript. The backend issues them as
   httpOnly cookies (`emr_access` / `emr_refresh`), so the browser attaches them
   automatically and an XSS cannot read them. This store holds only the user
   identity we get back from /auth/login/ and /auth/me/.

   `isAuthenticated` therefore derives from `user !== null`, not from a token —
   there is nothing readable to check. On reload the app asks the server. */

export const useAuthStore = create((set) => ({
  user: null,
  isLoading: true,
  mustChangePassword: false,

  setUser: (user) => set({ user }),
  setMustChangePassword: (v) => set({ mustChangePassword: !!v }),
  setLoading: (v) => set({ isLoading: !!v }),

  clear: () => set({ user: null, mustChangePassword: false }),
}));

/* Module-scoped accessors for the Axios interceptors (no React Hook needed). */
export const getCurrentUser = () => useAuthStore.getState().user;
export const isLoggedIn = () => useAuthStore.getState().user !== null;
