import apiClient from './client';

/* Treatment endpoints (doc 17 §7) — doctor-only on the server. */

export const treatmentApi = {
  get: (followUpId) =>
    apiClient.get(`/follow-ups/${followUpId}/treatment/`).then((r) => r.data),
  replace: (followUpId, items) =>
    apiClient.put(`/follow-ups/${followUpId}/treatment/`, { items }).then((r) => r.data),
  addItem: (followUpId, payload) =>
    apiClient.post(`/follow-ups/${followUpId}/treatment/items/`, payload).then((r) => r.data),
  updateItem: (followUpId, id, payload) =>
    apiClient.patch(`/follow-ups/${followUpId}/treatment/items/${id}/`, payload).then((r) => r.data),
  removeItem: (followUpId, id) =>
    apiClient.delete(`/follow-ups/${followUpId}/treatment/items/${id}/`).then((r) => r.data),
  carryForward: (followUpId) =>
    apiClient.post(`/follow-ups/${followUpId}/treatment/carry-forward/`).then((r) => r.data),
  patientHistory: (patientId, params = {}) =>
    apiClient
      .get(`/patients/${patientId}/treatments/`, { params: { page_size: 50, ...params } })
      .then((r) => r.data),
};

export const treatmentCatalogApi = {
  list: (params = {}) =>
    apiClient.get('/treatment-catalog/', { params: { page_size: 200, ...params } }).then((r) => r.data),
  create: (payload) =>
    apiClient.post('/treatment-catalog/', payload).then((r) => r.data),
  get: (id) =>
    apiClient.get(`/treatment-catalog/${id}/`).then((r) => r.data),
  update: (id, payload) =>
    apiClient.patch(`/treatment-catalog/${id}/`, payload).then((r) => r.data),
  remove: (id) =>
    apiClient.delete(`/treatment-catalog/${id}/`).then((r) => r.data),
};
