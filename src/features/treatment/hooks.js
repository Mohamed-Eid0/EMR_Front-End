import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { treatmentApi, treatmentCatalogApi } from '../../api/treatment.api';

/* ── Current treatment (per follow-up) ───────────────────────────────── */
export function useTreatment(followUpId) {
  return useQuery({
    queryKey: ['treatment', followUpId],
    queryFn: () => treatmentApi.get(followUpId),
    enabled: !!followUpId,
    retry: (count, err) => err?.status !== 404 && count < 2,
  });
}

export function useReplaceTreatment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId, items }) => treatmentApi.replace(followUpId, items),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['treatment', vars.followUpId] });
      qc.invalidateQueries({ queryKey: ['patient-treatments'] });
      qc.invalidateQueries({ queryKey: ['treatment-catalog'] });
      qc.invalidateQueries({ queryKey: ['follow-up', vars.followUpId] });
    },
  });
}

export function useAddTreatmentItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId, ...payload }) => treatmentApi.addItem(followUpId, payload),
    onSuccess: (_data, vars) => qc.invalidateQueries({ queryKey: ['treatment', vars.followUpId] }),
  });
}

export function useUpdateTreatmentItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId, id, ...payload }) => treatmentApi.updateItem(followUpId, id, payload),
    onSuccess: (_data, vars) => qc.invalidateQueries({ queryKey: ['treatment', vars.followUpId] }),
  });
}

export function useRemoveTreatmentItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId, id }) => treatmentApi.removeItem(followUpId, id),
    onSuccess: (_data, vars) => qc.invalidateQueries({ queryKey: ['treatment', vars.followUpId] }),
  });
}

export function useCarryForwardTreatment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followUpId }) => treatmentApi.carryForward(followUpId),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['treatment', vars.followUpId] });
      qc.invalidateQueries({ queryKey: ['patient-treatments'] });
    },
  });
}

export function usePatientTreatmentHistory(patientId) {
  return useQuery({
    queryKey: ['patient-treatments', patientId],
    queryFn: () => treatmentApi.patientHistory(patientId),
    enabled: !!patientId,
  });
}

/* ── Saved catalog ────────────────────────────────────────────────────── */
export function useTreatmentCatalog(params = {}) {
  return useQuery({
    queryKey: ['treatment-catalog', params],
    queryFn: () => treatmentCatalogApi.list(params),
    staleTime: 5 * 60_000,
  });
}

export function useCreateTreatmentCatalogItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: treatmentCatalogApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['treatment-catalog'] }),
  });
}
