import apiClient from './client';

export const metaApi = {
  choices: () => apiClient.get('/meta/choices/').then((r) => r.data),
};
