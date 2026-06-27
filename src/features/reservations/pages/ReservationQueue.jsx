import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/Button';
import Icon from '../../../components/shared/Icon';
import DataTable from '../../../components/shared/DataTable';
import FilterBar from '../../../components/shared/FilterBar';
import Pagination from '../../../components/shared/Pagination';
import StatusBadge from '../../../components/shared/StatusBadge';
import Modal from '../../../components/Modal';
import { useReservations, useConfirmReservation, useCancelReservation, useNoShowReservation } from '../hooks';
import { useToast } from '../../../context/useToast';
import { formatDate } from '../../../utils/formatters';
import './ReservationQueue.css';

const PAGE_SIZE = 20;

export default function ReservationQueue() {
  const { t, i18n } = useTranslation(['reservations', 'common', 'enums']);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({});
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');

  const confirm = useConfirmReservation();
  const cancel = useCancelReservation();
  const noShow = useNoShowReservation();

  const params = useMemo(() => {
    const p = { page, page_size: PAGE_SIZE, ordering: 'reserved_date' };
    if (filters.search) p.search = filters.search;
    if (filters.status) p.status = filters.status;
    if (filters.reservation_type) p.reservation_type = filters.reservation_type;
    if (filters.date?.from) p.date_from = filters.date.from;
    if (filters.date?.to) p.date_to = filters.date.to;
    return p;
  }, [page, filters]);

  const { data, isLoading, isError } = useReservations(params);
  const rows = data?.results || [];
  const numPages =
    data?.num_pages ??
    (data?.count ? Math.max(1, Math.ceil(data.count / PAGE_SIZE)) : 1);

  const filterDescriptors = [
    { name: 'search', type: 'search' },
    {
      name: 'status', type: 'select', label: t('reservations:filter_status'),
      options: ['pending', 'confirmed', 'cancelled', 'no_show'].map((v) => ({
        value: v, label: t(`enums:reservation_status.${v}`),
      })),
    },
    {
      name: 'reservation_type', type: 'select', label: t('reservations:filter_type'),
      options: ['new_case', 'follow_up'].map((v) => ({
        value: v, label: t(`enums:reservation_type.${v}`),
      })),
    },
    { name: 'date', type: 'daterange', label: t('reservations:filter_date') },
  ];

  const handleConfirm = async (id) => {
    try {
      await confirm.mutateAsync({ id });
      showToast(t('reservations:confirmed_toast'), 'success');
    } catch (e) {
      if (e?.code === 'patient_per_day_conflict') {
        showToast(t('validation:server.patient_per_day_conflict'), 'error');
      } else {
        showToast(e?.message || t('common:error'), 'error');
      }
    }
  };

  const handleNoShow = async (id) => {
    try { await noShow.mutateAsync({ id }); showToast(t('common:saved'), 'success'); }
    catch (e) { showToast(e?.message || t('common:error'), 'error'); }
  };

  const submitCancel = async () => {
    if (!cancelTarget) return;
    try {
      await cancel.mutateAsync({ id: cancelTarget.id, reason: cancelReason });
      showToast(t('common:saved'), 'success');
      setCancelTarget(null);
      setCancelReason('');
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  const columns = [
    {
      key: 'patient_code', header: t('reservations:patient_code'),
      cell: (r) => <code className="patient-code">{r.patient?.code}</code>,
    },
    {
      key: 'patient', header: t('reservations:patient'),
      cell: (r) => (
        <div className="patient-cell-name">
          <span className="patient-cell-name-text">
            {r.patient?.full_name}
            {r.is_guest && (
              <span className="guest-pill">
                <Icon name="Plane" size="xs" />
                {r.home_branch
                  ? (i18n.language === 'ar' ? (r.home_branch.name_ar || r.home_branch.name_en) : (r.home_branch.name_en || r.home_branch.name_ar))
                  : t('reservations:guest_badge_short', { defaultValue: 'Guest' })}
              </span>
            )}
          </span>
          {r.patient?.primary_phone && (
            <span className="patient-cell-name-meta" dir="ltr">{r.patient.primary_phone}</span>
          )}
        </div>
      ),
    },
    {
      key: 'reservation_type', header: t('reservations:type'),
      cell: (r) => <StatusBadge namespace="reservation_type" code={r.reservation_type} />,
    },
    {
      key: 'status', header: t('common:status'),
      cell: (r) => <StatusBadge namespace="reservation_status" code={r.status} />,
    },
    {
      key: 'reserved_date', header: t('reservations:scheduled_date'),
      cell: (r) => (
        <div className="reservation-date">
          <Icon name="CalendarDays" size="xs" />
          <span>{formatDate(r.reserved_date, i18n.language)}</span>
        </div>
      ),
    },
    {
      key: 'reserved_time', header: t('reservations:scheduled_time'),
      cell: (r) => r.reserved_time
        ? <span dir="ltr" className="tabular-nums">{r.reserved_time?.slice(0, 5)}</span>
        : '—',
    },
    {
      key: 'actions', header: t('reservations:actions'), align: 'end',
      cell: (r) => (
        <div className="reservation-row-actions" onClick={(e) => e.stopPropagation()}>
          {r.status === 'pending' && (
            <>
              <Button
                size="sm"
                variant="success"
                startIcon={<Icon name="CheckCircle2" size="xs" />}
                onClick={() => handleConfirm(r.id)}
                loading={confirm.isPending && confirm.variables?.id === r.id}
              >
                {t('reservations:confirm')}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                startIcon={<Icon name="UserX" size="xs" />}
                onClick={() => handleNoShow(r.id)}
              >
                {t('reservations:no_show')}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                startIcon={<Icon name="XCircle" size="xs" />}
                onClick={() => setCancelTarget(r)}
              >
                {t('reservations:cancel_reservation')}
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="reservation-queue-page">
      <header className="page-header">
        <div className="page-header-inner">
          <h1 className="page-title">{t('reservations:queue')}</h1>
          <p className="page-subtitle">{t('reservations:queue_subtitle')}</p>
        </div>
        <div className="page-header-actions">
          <Button
            variant="primary"
            startIcon={<Icon name="CalendarPlus" size="sm" />}
            onClick={() => navigate('/reception/reservations/new')}
          >
            {t('reservations:new')}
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
            title: t('reservations:empty_queue_title'),
            subtitle: t('reservations:empty_queue_subtitle'),
            icon: 'CalendarOff',
          }}
        />
      )}

      <Pagination page={page} numPages={numPages} onPageChange={setPage} />

      <Modal
        isOpen={!!cancelTarget}
        onClose={() => { setCancelTarget(null); setCancelReason(''); }}
        title={t('reservations:cancel_reservation')}
        subtitle={cancelTarget?.patient?.full_name}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCancelTarget(null)}>
              {t('common:cancel')}
            </Button>
            <Button
              variant="danger"
              loading={cancel.isPending}
              onClick={submitCancel}
            >
              {t('reservations:cancel_reservation')}
            </Button>
          </>
        }
      >
        <div className="form-field">
          <label htmlFor="cancel-reason">{t('reservations:cancel_reason')}</label>
          <textarea
            id="cancel-reason"
            rows={3}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
}
