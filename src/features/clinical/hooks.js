import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  followUpsApi,
  vitalsApi,
  symptomsApi,
  investigationsApi,
  diagnosesApi,
  assistantNotesApi,
  doctorNotesApi,
  attachmentsApi,
  patientTimelineApi,
} from '../../api/clinical.api';
import { catalogApi } from '../../api/catalog.api';

/* ── Follow-up (root encounter) ───────────────────────────────────────── */
export function useFollowUp(id) {
  return useQuery({
    queryKey: ['follow-up', id],
    queryFn: () => followUpsApi.get(id),
    enabled: !!id,
  });
}

export function useCompleteFollowUp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }) => followUpsApi.complete(id),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['follow-up', vars.id] });
      qc.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}

/* ── Vitals ───────────────────────────────────────────────────────────── */
export function useUpsertVitals() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId, ...payload }) => vitalsApi.upsert(followUpId, payload),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['follow-up', vars.followUpId] });
      qc.invalidateQueries({ queryKey: ['patient-timeline'] });
    },
  });
}

/* ── Symptoms ─────────────────────────────────────────────────────────── */
export function useAddSymptoms() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId, items }) => symptomsApi.addBulk(followUpId, items),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['follow-up', vars.followUpId] });
      qc.invalidateQueries({ queryKey: ['patient-timeline'] });
    },
  });
}

export function useRemoveSymptom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId, id }) => symptomsApi.remove(followUpId, id),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['follow-up', vars.followUpId] });
    },
  });
}

/* ── Investigations ───────────────────────────────────────────────────── */
export function useUpsertInvestigation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId, ...payload }) => investigationsApi.upsert(followUpId, payload),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['follow-up', vars.followUpId] });
      qc.invalidateQueries({ queryKey: ['patient-timeline'] });
    },
  });
}

export function useRemoveInvestigation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId, id }) => investigationsApi.remove(followUpId, id),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['follow-up', vars.followUpId] });
    },
  });
}

/* ── Diagnoses ────────────────────────────────────────────────────────── */
export function useAddDiagnoses() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId, items }) => diagnosesApi.addBulk(followUpId, items),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['follow-up', vars.followUpId] });
      qc.invalidateQueries({ queryKey: ['patient-timeline'] });
    },
  });
}

export function useRemoveDiagnosis() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId, id }) => diagnosesApi.remove(followUpId, id),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['follow-up', vars.followUpId] });
    },
  });
}

/* ── Notes ────────────────────────────────────────────────────────────── */
export function useAddAssistantNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId, text }) => assistantNotesApi.add(followUpId, text),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['follow-up', vars.followUpId] });
    },
  });
}

export function useAddDoctorNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId, text }) => doctorNotesApi.add(followUpId, text),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['follow-up', vars.followUpId] });
    },
  });
}

export function useUpdateDoctorNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId, id, text }) => doctorNotesApi.update(followUpId, id, text),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['follow-up', vars.followUpId] });
    },
  });
}

/* ── Attachments ──────────────────────────────────────────────────────── */
export function useAttachments(followUpId) {
  return useQuery({
    queryKey: ['attachments', followUpId],
    queryFn: () => attachmentsApi.list(followUpId),
    enabled: !!followUpId,
  });
}

export function useUploadAttachment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId, file, description }) =>
      attachmentsApi.upload(followUpId, file, description),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['attachments', vars.followUpId] });
      qc.invalidateQueries({ queryKey: ['follow-up', vars.followUpId] });
    },
  });
}

export function useDeleteAttachment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId, id }) => attachmentsApi.remove(followUpId, id),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['attachments', vars.followUpId] });
      qc.invalidateQueries({ queryKey: ['follow-up', vars.followUpId] });
    },
  });
}

/* ── Patient timeline (history across visits) ─────────────────────────── */
export function usePatientFollowUps(patientId) {
  return useQuery({
    queryKey: ['patient-follow-ups', patientId],
    queryFn: () => patientTimelineApi.followUps(patientId, { page_size: 100 }),
    enabled: !!patientId,
  });
}

export function usePatientTimeline(patientId, section) {
  return useQuery({
    queryKey: ['patient-timeline', patientId, section],
    queryFn: () => patientTimelineApi.section(patientId, section),
    enabled: !!patientId && !!section,
  });
}

/* ── Catalog (categorized pickers) ────────────────────────────────────── */
export function useCatalogSymptoms() {
  return useQuery({
    queryKey: ['catalog', 'symptoms'],
    queryFn: () => catalogApi.symptoms(),
    staleTime: 5 * 60_000,
  });
}

export function useSymptomCategories() {
  return useQuery({
    queryKey: ['catalog', 'symptom-categories'],
    queryFn: catalogApi.symptomCategories,
    staleTime: 5 * 60_000,
  });
}

export function useCatalogDiagnoses() {
  return useQuery({
    queryKey: ['catalog', 'diagnoses'],
    queryFn: () => catalogApi.diagnoses(),
    staleTime: 5 * 60_000,
  });
}

export function useDiagnosisCategories() {
  return useQuery({
    queryKey: ['catalog', 'diagnosis-categories'],
    queryFn: catalogApi.diagnosisCategories,
    staleTime: 5 * 60_000,
  });
}

export function useCatalogInvestigations() {
  return useQuery({
    queryKey: ['catalog', 'investigations'],
    queryFn: () => catalogApi.investigations(),
    staleTime: 5 * 60_000,
  });
}

export function useInvestigationCategories() {
  return useQuery({
    queryKey: ['catalog', 'investigation-categories'],
    queryFn: catalogApi.investigationCategories,
    staleTime: 5 * 60_000,
  });
}
