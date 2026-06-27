import apiClient from './client';

/* /management/* endpoints — doctor + admin only. */

export const settingsApi = {
  get: () => apiClient.get('/management/settings/').then((r) => r.data),
  update: (payload) => apiClient.patch('/management/settings/', payload).then((r) => r.data),
};

export const managementInvestigationsApi = {
  list: (params = {}) =>
    apiClient.get('/management/investigations/', { params: { page_size: 200, ...params } }).then((r) => r.data),
  create: (payload) => apiClient.post('/management/investigations/', payload).then((r) => r.data),
  get: (id) => apiClient.get(`/management/investigations/${id}/`).then((r) => r.data),
  update: (id, payload) =>
    apiClient.patch(`/management/investigations/${id}/`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/management/investigations/${id}/`).then((r) => r.data),

  categories: () => apiClient.get('/management/investigation-categories/').then((r) => r.data),
  createCategory: (payload) =>
    apiClient.post('/management/investigation-categories/', payload).then((r) => r.data),
  updateCategory: (id, payload) =>
    apiClient.patch(`/management/investigation-categories/${id}/`, payload).then((r) => r.data),
  removeCategory: (id) =>
    apiClient.delete(`/management/investigation-categories/${id}/`).then((r) => r.data),

  thresholds: (id) =>
    apiClient.get(`/management/investigations/${id}/thresholds/`).then((r) => r.data),
  replaceThresholds: (id, items) =>
    apiClient.put(`/management/investigations/${id}/thresholds/`, { items }).then((r) => r.data),
};

export const managementDiagnosesApi = {
  list: (params = {}) =>
    apiClient.get('/management/diagnoses/', { params: { page_size: 200, ...params } }).then((r) => r.data),
  create: (payload) => apiClient.post('/management/diagnoses/', payload).then((r) => r.data),
  update: (id, payload) =>
    apiClient.patch(`/management/diagnoses/${id}/`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/management/diagnoses/${id}/`).then((r) => r.data),

  categories: () => apiClient.get('/management/diagnosis-categories/').then((r) => r.data),
  createCategory: (payload) =>
    apiClient.post('/management/diagnosis-categories/', payload).then((r) => r.data),
  updateCategory: (id, payload) =>
    apiClient.patch(`/management/diagnosis-categories/${id}/`, payload).then((r) => r.data),
  removeCategory: (id) =>
    apiClient.delete(`/management/diagnosis-categories/${id}/`).then((r) => r.data),
};

export const managementSymptomsApi = {
  list: (params = {}) =>
    apiClient.get('/management/symptoms/', { params: { page_size: 200, ...params } }).then((r) => r.data),
  create: (payload) => apiClient.post('/management/symptoms/', payload).then((r) => r.data),
  update: (id, payload) =>
    apiClient.patch(`/management/symptoms/${id}/`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/management/symptoms/${id}/`).then((r) => r.data),

  categories: () => apiClient.get('/management/symptom-categories/').then((r) => r.data),
  createCategory: (payload) =>
    apiClient.post('/management/symptom-categories/', payload).then((r) => r.data),
  updateCategory: (id, payload) =>
    apiClient.patch(`/management/symptom-categories/${id}/`, payload).then((r) => r.data),
  removeCategory: (id) =>
    apiClient.delete(`/management/symptom-categories/${id}/`).then((r) => r.data),
};
