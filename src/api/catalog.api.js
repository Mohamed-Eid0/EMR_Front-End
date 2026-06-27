import apiClient from './client';

/* Catalog reads — bilingual rows for selectors. */

export const catalogApi = {
  symptoms: (params = {}) =>
    apiClient.get('/catalog/symptoms/', { params: { page_size: 200, ...params } }).then((r) => r.data),
  symptomCategories: () =>
    apiClient.get('/catalog/symptom-categories/').then((r) => r.data),
  diagnoses: (params = {}) =>
    apiClient.get('/catalog/diagnoses/', { params: { page_size: 200, ...params } }).then((r) => r.data),
  diagnosisCategories: () =>
    apiClient.get('/catalog/diagnosis-categories/').then((r) => r.data),
  investigations: (params = {}) =>
    apiClient.get('/catalog/investigations/', { params: { page_size: 200, ...params } }).then((r) => r.data),
  investigationCategories: () =>
    apiClient.get('/catalog/investigation-categories/').then((r) => r.data),
};
