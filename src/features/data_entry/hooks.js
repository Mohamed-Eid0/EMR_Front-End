import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dataEntryApi } from '../../api/dataentry.api';

export function useCheckDataEntryPatient() {
  return useMutation({ mutationFn: dataEntryApi.checkPatient });
}

export function useCreateDataEntryPatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: dataEntryApi.createPatient,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['data-entry-patients'] }),
  });
}

export function useDataEntryPatient(id) {
  return useQuery({
    queryKey: ['data-entry-patient', id],
    queryFn: () => dataEntryApi.getPatient(id),
    enabled: !!id,
  });
}

export function useUpdateDataEntryPatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => dataEntryApi.updatePatient(id, payload),
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ['data-entry-patient', vars.id] });
    },
  });
}

export function useHardDeletePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }) => dataEntryApi.hardDelete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['data-entry-patients'] }),
  });
}

export function useCreateHistoricalFollowUp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => dataEntryApi.createHistoricalFollowUp(id, payload),
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ['data-entry-patient', vars.id] });
      qc.invalidateQueries({ queryKey: ['patient-follow-ups'] });
    },
  });
}
