import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  settingsApi,
  managementInvestigationsApi,
  managementDiagnosesApi,
  managementSymptomsApi,
} from '../../api/management.api';

/* ── Clinic settings ─────────────────────────────────────────────────── */
export function useClinicSettings() {
  return useQuery({
    queryKey: ['clinic-settings'],
    queryFn: settingsApi.get,
    staleTime: 5 * 60_000,
  });
}

export function useUpdateClinicSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: settingsApi.update,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['clinic-settings'] }),
  });
}

/* ── Investigations + thresholds ─────────────────────────────────────── */
export function useManagementInvestigations(filters = {}) {
  return useQuery({
    queryKey: ['mgmt-investigations', filters],
    queryFn: () => managementInvestigationsApi.list(filters),
  });
}

export function useCreateInvestigation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: managementInvestigationsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mgmt-investigations'] });
      qc.invalidateQueries({ queryKey: ['catalog', 'investigations'] });
    },
  });
}

export function useUpdateInvestigation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => managementInvestigationsApi.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mgmt-investigations'] });
      qc.invalidateQueries({ queryKey: ['catalog', 'investigations'] });
    },
  });
}

export function useRemoveInvestigation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }) => managementInvestigationsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mgmt-investigations'] });
      qc.invalidateQueries({ queryKey: ['catalog', 'investigations'] });
    },
  });
}

export function useInvestigationCategoriesMgmt() {
  return useQuery({
    queryKey: ['mgmt-investigation-categories'],
    queryFn: managementInvestigationsApi.categories,
    staleTime: 5 * 60_000,
  });
}

export function useCreateInvestigationCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: managementInvestigationsApi.createCategory,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mgmt-investigation-categories'] }),
  });
}

export function useInvestigationThresholds(id) {
  return useQuery({
    queryKey: ['mgmt-investigation-thresholds', id],
    queryFn: () => managementInvestigationsApi.thresholds(id),
    enabled: !!id,
  });
}

export function useReplaceInvestigationThresholds() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, items }) => managementInvestigationsApi.replaceThresholds(id, items),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['mgmt-investigation-thresholds', vars.id] });
      qc.invalidateQueries({ queryKey: ['mgmt-investigations'] });
    },
  });
}

/* ── Diagnoses ────────────────────────────────────────────────────────── */
export function useManagementDiagnoses(filters = {}) {
  return useQuery({
    queryKey: ['mgmt-diagnoses', filters],
    queryFn: () => managementDiagnosesApi.list(filters),
  });
}

export function useCreateDiagnosisMgmt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: managementDiagnosesApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mgmt-diagnoses'] });
      qc.invalidateQueries({ queryKey: ['catalog', 'diagnoses'] });
    },
  });
}

export function useUpdateDiagnosisMgmt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => managementDiagnosesApi.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mgmt-diagnoses'] });
      qc.invalidateQueries({ queryKey: ['catalog', 'diagnoses'] });
    },
  });
}

export function useRemoveDiagnosisMgmt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }) => managementDiagnosesApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mgmt-diagnoses'] });
      qc.invalidateQueries({ queryKey: ['catalog', 'diagnoses'] });
    },
  });
}

export function useDiagnosisCategoriesMgmt() {
  return useQuery({
    queryKey: ['mgmt-diagnosis-categories'],
    queryFn: managementDiagnosesApi.categories,
    staleTime: 5 * 60_000,
  });
}

export function useCreateDiagnosisCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: managementDiagnosesApi.createCategory,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mgmt-diagnosis-categories'] }),
  });
}

/* ── Symptoms ────────────────────────────────────────────────────────── */
export function useManagementSymptoms(filters = {}) {
  return useQuery({
    queryKey: ['mgmt-symptoms', filters],
    queryFn: () => managementSymptomsApi.list(filters),
  });
}

export function useCreateSymptomMgmt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: managementSymptomsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mgmt-symptoms'] });
      qc.invalidateQueries({ queryKey: ['catalog', 'symptoms'] });
    },
  });
}

export function useUpdateSymptomMgmt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => managementSymptomsApi.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mgmt-symptoms'] });
      qc.invalidateQueries({ queryKey: ['catalog', 'symptoms'] });
    },
  });
}

export function useRemoveSymptomMgmt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }) => managementSymptomsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mgmt-symptoms'] });
      qc.invalidateQueries({ queryKey: ['catalog', 'symptoms'] });
    },
  });
}

export function useSymptomCategoriesMgmt() {
  return useQuery({
    queryKey: ['mgmt-symptom-categories'],
    queryFn: managementSymptomsApi.categories,
    staleTime: 5 * 60_000,
  });
}

export function useCreateSymptomCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: managementSymptomsApi.createCategory,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mgmt-symptom-categories'] }),
  });
}
