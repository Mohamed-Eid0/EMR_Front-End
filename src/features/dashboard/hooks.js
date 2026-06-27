import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../../api/dashboard.api';
import { useUiStore } from '../../stores/uiStore';

const branchKey = () => useUiStore.getState().activeBranch || '__all__';

export function useDashboardKpis() {
  return useQuery({
    queryKey: ['dashboard-kpis', { branch: branchKey() }],
    queryFn: dashboardApi.kpis,
    staleTime: 60_000,
  });
}
