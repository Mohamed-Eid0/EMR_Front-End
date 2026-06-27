import apiClient from './client';

export const appointmentsApi = {
  list: (params = {}) => apiClient.get('/appointments/', { params }).then((r) => r.data),
  today: () => apiClient.get('/appointments/today/').then((r) => r.data),
  get: (id) => apiClient.get(`/appointments/${id}/`).then((r) => r.data),
};
