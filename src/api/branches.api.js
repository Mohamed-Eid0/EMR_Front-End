import apiClient from './client';

export const branchesApi = {
  list: () => apiClient.get('/branches/').then((r) => r.data),
};
