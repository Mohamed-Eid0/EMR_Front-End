import apiClient from './client';

/* Clinical workspace endpoints (doc 17 §6).
   All writes target the CURRENT follow-up; reads use the patient timeline for history. */

export const followUpsApi = {
  get: (id) => apiClient.get(`/follow-ups/${id}/`).then((r) => r.data),
  complete: (id) => apiClient.post(`/follow-ups/${id}/complete/`).then((r) => r.data),
};

export const vitalsApi = {
  get: (followUpId) => apiClient.get(`/follow-ups/${followUpId}/vitals/`).then((r) => r.data),
  upsert: (followUpId, payload) =>
    apiClient.put(`/follow-ups/${followUpId}/vitals/`, payload).then((r) => r.data),
};

export const symptomsApi = {
  list: (followUpId) =>
    apiClient.get(`/follow-ups/${followUpId}/symptoms/`).then((r) => r.data),
  addBulk: (followUpId, items) =>
    apiClient.post(`/follow-ups/${followUpId}/symptoms/`, { items }).then((r) => r.data),
  update: (followUpId, id, payload) =>
    apiClient.patch(`/follow-ups/${followUpId}/symptoms/${id}/`, payload).then((r) => r.data),
  remove: (followUpId, id) =>
    apiClient.delete(`/follow-ups/${followUpId}/symptoms/${id}/`).then((r) => r.data),
};

export const investigationsApi = {
  list: (followUpId) =>
    apiClient.get(`/follow-ups/${followUpId}/investigations/`).then((r) => r.data),
  upsert: (followUpId, payload) =>
    apiClient.post(`/follow-ups/${followUpId}/investigations/`, payload).then((r) => r.data),
  update: (followUpId, id, payload) =>
    apiClient.patch(`/follow-ups/${followUpId}/investigations/${id}/`, payload).then((r) => r.data),
  remove: (followUpId, id) =>
    apiClient.delete(`/follow-ups/${followUpId}/investigations/${id}/`).then((r) => r.data),
};

export const diagnosesApi = {
  list: (followUpId) =>
    apiClient.get(`/follow-ups/${followUpId}/diagnoses/`).then((r) => r.data),
  addBulk: (followUpId, items) =>
    apiClient.post(`/follow-ups/${followUpId}/diagnoses/`, { items }).then((r) => r.data),
  update: (followUpId, id, payload) =>
    apiClient.patch(`/follow-ups/${followUpId}/diagnoses/${id}/`, payload).then((r) => r.data),
  remove: (followUpId, id) =>
    apiClient.delete(`/follow-ups/${followUpId}/diagnoses/${id}/`).then((r) => r.data),
};

export const assistantNotesApi = {
  list: (followUpId) =>
    apiClient.get(`/follow-ups/${followUpId}/assistant-notes/`).then((r) => r.data),
  add: (followUpId, text) =>
    apiClient.post(`/follow-ups/${followUpId}/assistant-notes/`, { text }).then((r) => r.data),
};

export const doctorNotesApi = {
  list: (followUpId) =>
    apiClient.get(`/follow-ups/${followUpId}/doctor-notes/`).then((r) => r.data),
  add: (followUpId, text) =>
    apiClient.post(`/follow-ups/${followUpId}/doctor-notes/`, { text }).then((r) => r.data),
  update: (followUpId, id, text) =>
    apiClient.patch(`/follow-ups/${followUpId}/doctor-notes/${id}/`, { text }).then((r) => r.data),
};

export const attachmentsApi = {
  list: (followUpId) =>
    apiClient.get(`/follow-ups/${followUpId}/attachments/`).then((r) => r.data),
  upload: (followUpId, file, description = '') => {
    const fd = new FormData();
    fd.append('file', file);
    if (description) fd.append('description', description);
    return apiClient
      .post(`/follow-ups/${followUpId}/attachments/`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
  remove: (followUpId, id) =>
    apiClient.delete(`/follow-ups/${followUpId}/attachments/${id}/`).then((r) => r.data),
  /* Fetches the binary as a Blob through the authenticated axios client so we
     keep the JWT/X-Active-Branch headers. The browser's anchor-href download
     and window.open() routes can't carry those headers, so we go via Blob. */
  fetchBlob: (followUpId, id) =>
    apiClient
      .get(`/follow-ups/${followUpId}/attachments/${id}/download/`, { responseType: 'blob' })
      .then((r) => r.data),
};

export const patientTimelineApi = {
  followUps: (patientId, params = {}) =>
    apiClient.get(`/patients/${patientId}/follow-ups/`, { params }).then((r) => r.data),
  section: (patientId, section) =>
    apiClient
      .get(`/patients/${patientId}/timeline/`, { params: { section } })
      .then((r) => r.data),
};
