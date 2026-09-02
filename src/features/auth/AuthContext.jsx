import { useCallback, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../stores/authStore';
import { useUiStore } from '../../stores/uiStore';
import { authApi } from '../../api/auth.api';
import { ensureCsrfToken } from '../../api/client';
import { AuthContext } from './authContextValue';

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);
  const mustChangePassword = useAuthStore((s) => s.mustChangePassword);
  const setUser = useAuthStore((s) => s.setUser);
  const setLoading = useAuthStore((s) => s.setLoading);
  const setMustChange = useAuthStore((s) => s.setMustChangePassword);
  const clearAuth = useAuthStore((s) => s.clear);
  const setActiveBranch = useUiStore((s) => s.setActiveBranch);

  const applyUser = useCallback((u, mustChange) => {
    setUser(u || null);
    setMustChange(!!mustChange);
    // Default the active branch to the user's home branch the first time only.
    if (u?.branch?.code && useUiStore.getState().activeBranch === null) {
      if (u.role === 'doctor' || u.role === 'admin') {
        setActiveBranch(u.branch.code);
      }
    }
  }, [setUser, setMustChange, setActiveBranch]);

  const refreshMe = useCallback(async () => {
    try {
      const data = await authApi.me();
      // Backend may return either {user, must_change_password} or the user directly.
      const u = data?.user || data;
      applyUser(u, data?.must_change_password ?? u?.must_change_password);
      return u;
    } catch (e) {
      if (e?.status === 401 || e?.status === 403) {
        clearAuth();
      }
      return null;
    }
  }, [applyUser, clearAuth]);

  /* Boot.

     With httpOnly cookies there is nothing readable to gate on — the tokens are
     invisible to JS, so the only way to know whether this browser has a live
     session is to ask the server. We therefore call /auth/me/ unconditionally.
     A 401 here is the normal "not logged in" answer, not an error: the response
     interceptor attempts one silent refresh (which is what restores the session
     on reload once the 2h access token has expired but the 7d refresh cookie is
     still good), and if that also fails refreshMe returns null.

     The interceptor's hard redirect is suppressed while no user is loaded, so
     boot never triggers a full page reload -- ProtectedRoute sends the visitor
     to /login client-side instead.

     ensureCsrfToken() runs first so the login form's POST has a token ready. */
  useEffect(() => {
    let cancelled = false;
    async function boot() {
      setLoading(true);
      await ensureCsrfToken();
      await refreshMe();
      if (!cancelled) setLoading(false);
    }
    boot();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authApi.login(credentials);
    const u = data?.user || null;
    applyUser(u, data?.must_change_password);
    return u;
  }, [applyUser]);

  const logout = useCallback(async () => {
    // Server-side blacklist + cookie clear. Even if it fails (offline, expired
    // token) we drop local state so the UI cannot keep showing a stale session.
    try { await authApi.logout(); } catch { /* ignore */ }
    clearAuth();
    queryClient.clear();
  }, [clearAuth, queryClient]);

  const role = user?.role || null;

  const value = {
    currentUser: user,
    isAuthenticated: !!user,
    isLoading,
    mustChangePassword,
    role,
    branch: user?.branch || null,
    preferredLanguage: user?.preferred_language || null,
    isAdmin: role === 'admin',
    isDoctor: role === 'doctor',
    isReceptionist: role === 'receptionist',
    isAssistant: role === 'assistant',
    isDataEntry: role === 'data_entry',
    login,
    logout,
    refreshMe,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
