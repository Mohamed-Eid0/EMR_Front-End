import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/* UI-level cross-cutting state.
   - activeBranch: null means "All branches" (doctor/admin only). The Axios
     request interceptor reads this directly and injects the X-Active-Branch
     header when set.
   - language: kept in sync with i18n; persisted so the next visit honours it. */

export const useUiStore = create(
  persist(
    (set) => ({
      activeBranch: null,
      setActiveBranch: (branch) => set({ activeBranch: branch }),

      language: 'ar',
      setLanguage: (language) => set({ language }),
    }),
    {
      name: 'emr-ui',
      partialize: (s) => ({ activeBranch: s.activeBranch, language: s.language }),
    },
  ),
);

/* Module-scoped getter for Axios interceptors (no React Hook needed). */
export const getActiveBranch = () => useUiStore.getState().activeBranch;
