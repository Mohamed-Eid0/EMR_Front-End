import apiClient from './client';

export const patientsApi = {
  list: (params = {}) => apiClient.get('/patients/', { params }).then((r) => r.data),
  get: (id) => apiClient.get(`/patients/${id}/`).then((r) => r.data),
  create: (payload) => apiClient.post('/patients/', payload).then((r) => r.data),
  update: (id, payload) => apiClient.patch(`/patients/${id}/`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/patients/${id}/`).then((r) => r.data),
  checkExistence: (payload) =>
    apiClient.post('/patients/check-existence/', payload).then((r) => r.data),
  crossBranchSearch: (params) =>
    apiClient.get('/patients/cross-branch-search/', { params }).then((r) => r.data),
};
