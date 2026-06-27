import { useCallback, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../stores/authStore';
import { useUiStore } from '../../stores/uiStore';
import { authApi } from '../../api/auth.api';
import { AuthContext } from './authContextValue';

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((s) => s.accessToken);
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);
  const mustChangePassword = useAuthStore((s) => s.mustChangePassword);
  const setUser = useAuthStore((s) => s.setUser);
  const setTokens = useAuthStore((s) => s.setTokens);
  const setLoading = useAuthStore((s) => s.setLoading);
  const setMustChange = useAuthStore((s) => s.setMustChangePassword);
  const clearAuth = useAuthStore((s) => s.clear);
  const setActiveBranch = useUiStore((s) => s.setActiveBranch);

  const refreshMe = useCallback(async () => {
    try {
      const data = await authApi.me();
      // Backend may return either {user, must_change_password} or the user directly.
      const u = data?.user || data;
      setUser(u || null);
      setMustChange(!!data?.must_change_password);
      // Default the active branch to the user's home branch the first time only.
      if (u?.branch?.code && useUiStore.getState().activeBranch === null) {
        if (u.role === 'doctor' || u.role === 'admin') {
          setActiveBranch(u.branch.code);
        }
      }
      return u;
    } catch (e) {
      if (e?.status === 401 || e?.status === 403) {
        clearAuth();
      }
      return null;
    }
  }, [clearAuth, setMustChange, setUser, setActiveBranch]);

  // Boot: if we have a refresh token but no access yet, attempt /auth/me/
  // (the response interceptor will run the silent refresh transparently).
  useEffect(() => {
    let cancelled = false;
    async function boot() {
      setLoading(true);
      if (refreshToken || accessToken) {
        await refreshMe();
      }
      if (!cancelled) setLoading(false);
    }
    boot();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authApi.login(credentials);
    setTokens({ access: data.access, refresh: data.refresh });
    const u = data.user || null;
    setUser(u);
    setMustChange(!!data?.must_change_password);
    if (u?.branch?.code && (u.role === 'doctor' || u.role === 'admin')) {
      setActiveBranch(u.branch.code);
    }
    return u;
  }, [setTokens, setUser, setMustChange, setActiveBranch]);

  const logout = useCallback(async () => {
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
