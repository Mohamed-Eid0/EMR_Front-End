import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { branchesApi } from '../../api/branches.api';
import { useAuth } from '../../features/auth/useAuth';
import { useUiStore } from '../../stores/uiStore';
import Icon from './Icon';
import './BranchSwitcher.css';

/* Visible only for doctor/admin. Changing the active branch invalidates
   branch-scoped query caches so the lists refetch under the new scope. */
export default function BranchSwitcher() {
  const { t, i18n } = useTranslation();
  const { isDoctor, isAdmin } = useAuth();
  const activeBranch = useUiStore((s) => s.activeBranch);
  const setActiveBranch = useUiStore((s) => s.setActiveBranch);
  const queryClient = useQueryClient();

  const { data: branches } = useQuery({
    queryKey: ['branches'],
    queryFn: branchesApi.list,
    enabled: isDoctor || isAdmin,
    staleTime: 5 * 60_000,
  });

  if (!isDoctor && !isAdmin) return null;

  const onChange = (e) => {
    const next = e.target.value === '__all__' ? null : e.target.value;
    setActiveBranch(next);
    queryClient.invalidateQueries({
      predicate: (q) => {
        const key = q.queryKey?.[0];
        return ['patients', 'reservations', 'appointments', 'dashboard'].includes(key);
      },
    });
  };

  const items = Array.isArray(branches?.results)
    ? branches.results
    : Array.isArray(branches)
      ? branches
      : Array.isArray(branches?.value)
        ? branches.value
        : [];

  return (
    <div className="branch-switcher">
      <Icon name="Building2" size="sm" className="branch-switcher-icon" />
      <select
        aria-label={t('common:branch')}
        value={activeBranch ?? '__all__'}
        onChange={onChange}
      >
        <option value="__all__">{t('common:all_branches')}</option>
        {items.map((b) => (
          <option key={b.code} value={b.code}>
            {i18n.language === 'ar' ? (b.name_ar || b.name_en || b.code) : (b.name_en || b.name_ar || b.code)}
          </option>
        ))}
      </select>
      <Icon name="ChevronDown" size="sm" className="branch-switcher-caret" />
    </div>
  );
}
