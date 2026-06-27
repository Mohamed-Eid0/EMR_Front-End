import apiClient from './client';

export const reservationsApi = {
  list: (params = {}) => apiClient.get('/reservations/', { params }).then((r) => r.data),
  get: (id) => apiClient.get(`/reservations/${id}/`).then((r) => r.data),
  create: (payload) => apiClient.post('/reservations/', payload).then((r) => r.data),
  update: (id, payload) => apiClient.patch(`/reservations/${id}/`, payload).then((r) => r.data),
  confirm: (id) => apiClient.post(`/reservations/${id}/confirm/`).then((r) => r.data),
  cancel: (id, reason = '') =>
    apiClient.post(`/reservations/${id}/cancel/`, { reason }).then((r) => r.data),
  noShow: (id) => apiClient.post(`/reservations/${id}/no-show/`).then((r) => r.data),
};
