import { useQuery } from '@tanstack/react-query';
import { appointmentsApi } from '../../api/appointments.api';
import { useUiStore } from '../../stores/uiStore';

const branchKey = () => useUiStore.getState().activeBranch || '__all__';

export function useAppointments(filters = {}) {
  return useQuery({
    queryKey: ['appointments', { branch: branchKey(), ...filters }],
    queryFn: () => appointmentsApi.list(filters),
    keepPreviousData: true,
  });
}

export function useTodayAppointments() {
  return useQuery({
    queryKey: ['appointments', 'today', { branch: branchKey() }],
    queryFn: appointmentsApi.today,
  });
}
