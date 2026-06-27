import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { patientsApi } from '../../api/patients.api';
import { useUiStore } from '../../stores/uiStore';

const branchKey = () => useUiStore.getState().activeBranch || '__all__';

export function usePatients(filters = {}) {
  return useQuery({
    queryKey: ['patients', { branch: branchKey(), ...filters }],
    queryFn: () => patientsApi.list(filters),
    keepPreviousData: true,
  });
}

export function usePatient(id) {
  return useQuery({
    queryKey: ['patient', id, { branch: branchKey() }],
    queryFn: () => patientsApi.get(id),
    enabled: !!id,
  });
}

export function useCreatePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: patientsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['patients'] }),
  });
}

export function useUpdatePatient(id) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => patientsApi.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['patients'] });
      qc.invalidateQueries({ queryKey: ['patient', id] });
    },
  });
}

export function useCheckPatientExistence() {
  return useMutation({ mutationFn: patientsApi.checkExistence });
}

export function useCrossBranchSearch() {
  return useMutation({ mutationFn: patientsApi.crossBranchSearch });
}
