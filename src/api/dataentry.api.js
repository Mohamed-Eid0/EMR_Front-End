import apiClient from './client';

export const dataEntryApi = {
  checkPatient: (payload) =>
    apiClient.post('/data-entry/check-patient/', payload).then((r) => r.data),
  createPatient: (payload) =>
    apiClient.post('/data-entry/patients/', payload).then((r) => r.data),
  getPatient: (id) =>
    apiClient.get(`/data-entry/patients/${id}/`).then((r) => r.data),
  updatePatient: (id, payload) =>
    apiClient.patch(`/data-entry/patients/${id}/`, payload).then((r) => r.data),
  hardDelete: (id) =>
    apiClient.delete(`/data-entry/patients/${id}/`, { data: { confirm: true } }).then((r) => r.data),
  createHistoricalFollowUp: (id, payload) =>
    apiClient.post(`/data-entry/patients/${id}/follow-ups/`, payload).then((r) => r.data),
};
