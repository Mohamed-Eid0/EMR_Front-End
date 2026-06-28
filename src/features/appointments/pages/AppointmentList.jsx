import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/Button';
import Icon from '../../../components/shared/Icon';
import DataTable from '../../../components/shared/DataTable';
import FilterBar from '../../../components/shared/FilterBar';
import Pagination from '../../../components/shared/Pagination';
import StatusBadge from '../../../components/shared/StatusBadge';
import { useAppointments } from '../hooks';
import { formatDate } from '../../../utils/formatters';
import './AppointmentList.css';

const PAGE_SIZE = 20;

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/* Two modes:
   - "today" (default): hits /appointments/?appointment_date=<today>
   - "all":  hits /appointments/ with the date-range filter and pagination. */
export default function AppointmentList({ defaultMode = 'today', forRole = 'reception' }) {
  const { t, i18n } = useTranslation(['appointments', 'common', 'enums']);
  const navigate = useNavigate();
  const [mode, setMode] = useState(defaultMode);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({});

  const params = useMemo(() => {
    if (mode === 'today') return { appointment_date: todayISO() };
    const p = { page, page_size: PAGE_SIZE, ordering: 'appointment_date' };
    if (filters.range?.from) p.date_from = filters.range.from;
    if (filters.range?.to) p.date_to = filters.range.to;
    if (filters.date) p.appointment_date = filters.date;
    if (filters.status) p.status = filters.status;
    if (filters.appointment_type) p.appointment_type = filters.appointment_type;
    if (filters.search) p.search = filters.search;
    p.all_dates = 'true';
    return p;
  }, [mode, page, filters]);

  const { data, isLoading, isError } = useAppointments(params);
  const rows = data?.results || data || [];
  const numPages = data?.num_pages ?? (data?.count ? Math.max(1, Math.ceil(data.count / PAGE_SIZE)) : 1);

  const columns = [
    {
      key: 'appointment_date', header: t('appointments:date'),
      cell: (a) => (
        <div className="appt-cell-date">
          <Icon name="CalendarDays" size="xs" />
          <span>{formatDate(a.appointment_date, i18n.language)}</span>
        </div>
      ),
    },
    {
      key: 'patient_code', header: t('reservations:patient_code', { defaultValue: t('appointments:patient') }),
      cell: (a) => a.patient?.code
        ? <code className="patient-code">{a.patient.code}</code>
        : '—',
    },
    {
      key: 'patient', header: t('appointments:patient'),
      cell: (a) => (
        <div className="patient-cell-name">
          <span className="patient-cell-name-text">
            {a.patient?.full_name}
            {a.is_guest && (
              <span className="guest-pill">
                <Icon name="Plane" size="xs" />
                {a.home_branch
                  ? (i18n.language === 'ar' ? (a.home_branch.name_ar || a.home_branch.name_en) : (a.home_branch.name_en || a.home_branch.name_ar))
                  : 'Guest'}
              </span>
            )}
          </span>
          {a.patient?.primary_phone && (
            <span className="patient-cell-name-meta" dir="ltr">{a.patient.primary_phone}</span>
          )}
        </div>
      ),
    },
    {
      key: 'appointment_type', header: t('appointments:type'),
      cell: (a) => <StatusBadge namespace="appointment_type" code={a.appointment_type} />,
    },
    {
      key: 'status', header: t('appointments:status'),
      cell: (a) => <StatusBadge namespace="appointment_status" code={a.status} />,
    },
    {
      key: 'actions', header: '', align: 'end',
      cell: (a) => {
        const followUpId = a.follow_up?.id || a.follow_up_id;
        const goToWorkspace = !!followUpId && (forRole === 'doctor' || forRole === 'assistant');
        const onClick = () => {
          if (goToWorkspace) {
            navigate(forRole === 'doctor'
              ? `/doctor/follow-ups/${followUpId}`
              : `/assistant/follow-ups/${followUpId}`);
            return;
          }
          if (forRole === 'doctor') navigate(`/doctor/patients/${a.patient?.id}`);
          else if (forRole === 'assistant') navigate(`/assistant/patients/${a.patient?.id}`);
          else navigate(`/reception/patients/${a.patient?.id}`);
        };
        return (
          <Button
            size="sm"
            variant={goToWorkspace ? 'primary' : 'ghost'}
            startIcon={goToWorkspace ? <Icon name="Stethoscope" size="xs" /> : null}
            endIcon={<Icon name="ChevronRight" size="xs" className="icon-directional" />}
            onClick={onClick}
          >
            {goToWorkspace ? t('appointments:open_visit', { defaultValue: t('appointments:open') }) : t('appointments:open')}
          </Button>
        );
      },
    },
  ];

  return (
    <div className="appointment-list-page">
      <header className="page-header">
        <div className="page-header-inner">
          <h1 className="page-title">{t('appointments:title')}</h1>
          <p className="page-subtitle">{t('appointments:list_subtitle')}</p>
        </div>
        <div className="page-header-actions">
          <div className="appt-mode-toggle" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'today'}
              className={`appt-mode-btn${mode === 'today' ? ' active' : ''}`}
              onClick={() => { setMode('today'); setPage(1); }}
            >
              <Icon name="CalendarCheck" size="sm" />
              {t('appointments:today')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'all'}
              className={`appt-mode-btn${mode === 'all' ? ' active' : ''}`}
              onClick={() => { setMode('all'); setPage(1); }}
            >
              <Icon name="CalendarRange" size="sm" />
              {t('appointments:filter_date_range')}
            </button>
          </div>
        </div>
      </header>

      {mode === 'all' && (
        <FilterBar
          filters={[
            { name: 'search', type: 'search' },
            { name: 'date', type: 'date', label: t('appointments:filter_date') },
            { name: 'range', type: 'daterange', label: t('appointments:filter_date_range') },
            {
              name: 'status', type: 'select', label: t('appointments:filter_status'),
              options: ['scheduled', 'in_progress', 'completed', 'cancelled'].map((v) => ({
                value: v, label: t(`enums:appointment_status.${v}`),
              })),
            },
            {
              name: 'appointment_type', type: 'select', label: t('appointments:filter_type'),
              options: ['new_case', 'follow_up', 'walk_in'].map((v) => ({
                value: v, label: t(`enums:appointment_type.${v}`),
              })),
            },
          ]}
          values={filters}
          onChange={(v) => { setFilters(v); setPage(1); }}
          onReset={() => { setFilters({}); setPage(1); }}
        />
      )}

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
            title: t('appointments:empty_title'),
            subtitle: t('appointments:empty_subtitle'),
            icon: 'CalendarOff',
          }}
        />
      )}

      {mode === 'all' && (
        <Pagination page={page} numPages={numPages} onPageChange={setPage} />
      )}
    </div>
  );
}
