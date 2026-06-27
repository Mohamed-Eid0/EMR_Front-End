import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import Button from '../../../components/Button';
import Icon from '../../../components/shared/Icon';
import DataTable from '../../../components/shared/DataTable';
import FilterBar from '../../../components/shared/FilterBar';
import Pagination from '../../../components/shared/Pagination';
import StatusBadge from '../../../components/shared/StatusBadge';
import Modal from '../../../components/Modal';
import { branchesApi } from '../../../api/branches.api';
import {
  useUsers,
  useCreateUser,
  useUpdateUser,
  useActivateUser,
  useDeactivateUser,
  useSetUserPassword,
} from '../hooks';
import { useAuth } from '../../auth/useAuth';
import { useToast } from '../../../context/useToast';
import UserForm from '../components/UserForm';
import SetPasswordForm from '../components/SetPasswordForm';
import './UsersList.css';

const PAGE_SIZE = 20;

export default function UsersList() {
  const { t, i18n } = useTranslation(['users', 'common', 'enums']);
  const { currentUser, isAdmin } = useAuth();
  const { showToast } = useToast();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({});

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [pwdTarget, setPwdTarget] = useState(null);

  const { data: branches } = useQuery({
    queryKey: ['branches'],
    queryFn: branchesApi.list,
    staleTime: Infinity,
  });

  const params = useMemo(() => {
    const p = { page, page_size: PAGE_SIZE, ordering: '-created_at' };
    if (filters.search) p.search = filters.search;
    if (filters.role) p.role = filters.role;
    if (filters.branch) p.branch = filters.branch;
    if (filters.is_active != null && filters.is_active !== '') p.is_active = filters.is_active;
    return p;
  }, [page, filters]);

  const { data, isLoading, isError } = useUsers(params);
  const rows = data?.results || data || [];
  const numPages = data?.num_pages ?? (data?.count ? Math.max(1, Math.ceil(data.count / PAGE_SIZE)) : 1);

  const createMut = useCreateUser();
  const updateMut = useUpdateUser();
  const activateMut = useActivateUser();
  const deactivateMut = useDeactivateUser();
  const setPwdMut = useSetUserPassword();

  const onCreate = async (values) => {
    try {
      await createMut.mutateAsync(values);
      showToast(t('users:user_created'), 'success');
      setCreateOpen(false);
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  const onEdit = async (values) => {
    try {
      await updateMut.mutateAsync({ id: editTarget.id, ...values });
      showToast(t('common:saved'), 'success');
      setEditTarget(null);
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  const onToggleActive = async (user) => {
    try {
      if (user.is_active) {
        await deactivateMut.mutateAsync({ id: user.id });
        showToast(t('users:user_deactivated'), 'success');
      } else {
        await activateMut.mutateAsync({ id: user.id });
        showToast(t('users:user_activated'), 'success');
      }
    } catch (e) {
      const msg = e?.code === 'doctor_deactivation_admin_only'
        ? t('users:err_doctor_deactivation_admin_only')
        : e?.message || t('common:error');
      showToast(msg, 'error');
    }
  };

  const onSetPwd = async (payload) => {
    try {
      await setPwdMut.mutateAsync({ id: pwdTarget.id, ...payload });
      showToast(t('users:password_set'), 'success');
      setPwdTarget(null);
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  const canDeactivate = (u) => {
    if (u.id === currentUser?.id) return false;
    if (isAdmin) return true;
    return u.role !== 'doctor';
  };

  const filterDescriptors = [
    { name: 'search', type: 'search', placeholder: t('users:search_placeholder') },
    {
      name: 'role', type: 'select', label: t('users:role'),
      options: ['admin', 'doctor', 'receptionist', 'assistant', 'data_entry'].map((r) => ({
        value: r, label: t(`enums:role.${r}`),
      })),
      allLabel: t('common:all'),
    },
    {
      name: 'branch', type: 'select', label: t('users:branch'),
      options: (branches || []).map((b) => ({
        value: b.code,
        label: i18n.language === 'ar' ? (b.name_ar || b.name_en) : (b.name_en || b.name_ar),
      })),
      allLabel: t('common:all'),
    },
    {
      name: 'is_active', type: 'select', label: t('users:status'),
      options: [
        { value: 'true', label: t('users:status_active') },
        { value: 'false', label: t('users:status_inactive') },
      ],
      allLabel: t('common:all'),
    },
  ];

  const columns = [
    {
      key: 'full_name', header: t('users:full_name'),
      cell: (u) => (
        <div className="users-cell-name">
          <span className="users-cell-avatar" aria-hidden>
            {(u.full_name || u.username || '?').trim().charAt(0).toUpperCase()}
          </span>
          <div>
            <div className="users-cell-name-text">{u.full_name || '—'}</div>
            <div className="users-cell-username" dir="ltr">@{u.username}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'role', header: t('users:role'),
      cell: (u) => <StatusBadge namespace="role" code={u.role} />,
    },
    {
      key: 'branch', header: t('users:branch'),
      cell: (u) => u.branch
        ? <span>{i18n.language === 'ar' ? (u.branch.name_ar || u.branch.name_en) : (u.branch.name_en || u.branch.name_ar)}</span>
        : '—',
    },
    {
      key: 'is_active', header: t('users:status'),
      cell: (u) => (
        <span className={`users-status-pill ${u.is_active ? 'is-active' : 'is-inactive'}`}>
          <span className="users-status-dot" />
          {u.is_active ? t('users:status_active') : t('users:status_inactive')}
        </span>
      ),
    },
    {
      key: 'actions', header: '', align: 'end',
      cell: (u) => (
        <div className="users-row-actions" onClick={(e) => e.stopPropagation()}>
          <button type="button" onClick={() => setEditTarget(u)} title={t('common:edit')}>
            <Icon name="Pencil" size="sm" />
          </button>
          <button type="button" onClick={() => setPwdTarget(u)} title={t('users:set_password')}>
            <Icon name="KeyRound" size="sm" />
          </button>
          {canDeactivate(u) && (
            <button
              type="button"
              onClick={() => onToggleActive(u)}
              title={u.is_active ? t('users:deactivate') : t('users:activate')}
              className={u.is_active ? 'is-danger' : ''}
            >
              <Icon name={u.is_active ? 'UserX' : 'UserCheck'} size="sm" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="users-list-page">
      <header className="page-header">
        <div className="page-header-inner">
          <h1 className="page-title">{t('users:title')}</h1>
          <p className="page-subtitle">{t('users:subtitle')}</p>
        </div>
        <div className="page-header-actions">
          <Button
            variant="primary"
            startIcon={<Icon name="UserPlus" size="sm" />}
            onClick={() => setCreateOpen(true)}
          >
            {t('users:new_user')}
          </Button>
        </div>
      </header>

      <FilterBar
        filters={filterDescriptors}
        values={filters}
        onChange={(v) => { setFilters(v); setPage(1); }}
        onReset={() => { setFilters({}); setPage(1); }}
      />

      {isError ? (
        <div className="card empty-state">
          <div className="empty-state-icon"><Icon name="ServerCrash" size="lg" /></div>
          <div className="empty-state-text">{t('common:error_loading')}</div>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={rows}
          isLoading={isLoading}
          emptyState={{
            title: t('users:empty_title'),
            subtitle: t('users:empty_subtitle'),
            icon: 'UserSearch',
          }}
        />
      )}

      <Pagination page={page} numPages={numPages} onPageChange={setPage} />

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title={t('users:new_user')}
        subtitle={t('users:new_user_hint')}
        size="lg"
      >
        <UserForm
          mode="create"
          branches={branches || []}
          onSubmit={onCreate}
          onCancel={() => setCreateOpen(false)}
          submitting={createMut.isPending}
        />
      </Modal>

      <Modal
        isOpen={!!editTarget}
        onClose={() => setEditTarget(null)}
        title={t('users:edit_user')}
        subtitle={editTarget?.username}
        size="lg"
      >
        {editTarget && (
          <UserForm
            mode="edit"
            branches={branches || []}
            defaultValues={{
              username: editTarget.username,
              full_name: editTarget.full_name || '',
              role: editTarget.role,
              branch: editTarget.branch?.code || '',
              email: editTarget.email || '',
              preferred_language: editTarget.preferred_language || 'ar',
              password: '',
            }}
            onSubmit={onEdit}
            onCancel={() => setEditTarget(null)}
            submitting={updateMut.isPending}
          />
        )}
      </Modal>

      <Modal
        isOpen={!!pwdTarget}
        onClose={() => setPwdTarget(null)}
        title={t('users:set_password')}
        subtitle={pwdTarget?.full_name || pwdTarget?.username}
        size="md"
      >
        <SetPasswordForm
          onSubmit={onSetPwd}
          onCancel={() => setPwdTarget(null)}
          submitting={setPwdMut.isPending}
        />
      </Modal>
    </div>
  );
}
