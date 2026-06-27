import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { reservationsApi } from '../../api/reservations.api';
import { useUiStore } from '../../stores/uiStore';

const branchKey = () => useUiStore.getState().activeBranch || '__all__';

export function useReservations(filters = {}) {
  return useQuery({
    queryKey: ['reservations', { branch: branchKey(), ...filters }],
    queryFn: () => reservationsApi.list(filters),
    keepPreviousData: true,
  });
}

export function useReservation(id) {
  return useQuery({
    queryKey: ['reservation', id, { branch: branchKey() }],
    queryFn: () => reservationsApi.get(id),
    enabled: !!id,
  });
}

export function useCreateReservation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: reservationsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reservations'] });
      qc.invalidateQueries({ queryKey: ['patients'] });
    },
  });
}

export function useConfirmReservation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }) => reservationsApi.confirm(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reservations'] });
      qc.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}

export function useCancelReservation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }) => reservationsApi.cancel(id, reason),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reservations'] }),
  });
}

export function useNoShowReservation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }) => reservationsApi.noShow(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reservations'] }),
  });
}
