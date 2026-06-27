import apiClient from './client';

export const dashboardApi = {
  kpis: () => apiClient.get('/dashboard/kpis/').then((r) => r.data),
};
