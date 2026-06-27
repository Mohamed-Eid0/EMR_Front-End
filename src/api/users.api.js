import apiClient from './client';

export const usersApi = {
  list: (params = {}) => apiClient.get('/users/', { params }).then((r) => r.data),
  get: (id) => apiClient.get(`/users/${id}/`).then((r) => r.data),
  create: (payload) => apiClient.post('/users/', payload).then((r) => r.data),
  update: (id, payload) => apiClient.patch(`/users/${id}/`, payload).then((r) => r.data),
  activate: (id) => apiClient.post(`/users/${id}/activate/`).then((r) => r.data),
  deactivate: (id) => apiClient.post(`/users/${id}/deactivate/`).then((r) => r.data),
  setPassword: (id, payload) =>
    apiClient.post(`/users/${id}/set-password/`, payload).then((r) => r.data),
  updateMe: (payload) => apiClient.patch('/users/me/', payload).then((r) => r.data),
};
