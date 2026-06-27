import { QueryClient } from '@tanstack/react-query';

/* One QueryClient for the whole app.
   - staleTime 30s for lists (cuts duplicate fetches on tab focus)
   - retry off for 4xx (no point retrying validation/auth errors) */

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        const status = error?.status;
        if (status >= 400 && status < 500) return false;
        return failureCount < 2;
      },
    },
    mutations: {
      retry: false,
    },
  },
});
