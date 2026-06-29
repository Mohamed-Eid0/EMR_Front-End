import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import Button from '../../../components/Button';
import Icon from '../../../components/shared/Icon';
import DataTable from '../../../components/shared/DataTable';
import FilterBar from '../../../components/shared/FilterBar';
import Pagination from '../../../components/shared/Pagination';
import StatusBadge from '../../../components/shared/StatusBadge';
import { usePatients } from '../hooks';
import { useCatalogDiagnoses } from '../../clinical/hooks';
import { useAuth } from '../../auth/useAuth';
import { metaApi } from '../../../api/meta.api';
import { formatDate, formatAge } from '../../../utils/formatters';
import './PatientList.css';

const PAGE_SIZE = 20;

export default function PatientList() {
  const { t, i18n } = useTranslation(['patients', 'common', 'enums']);
  const navigate = useNavigate();
  const { isReceptionist, isDoctor, isAdmin, isAssistant } = useAuth();

  const basePath = isDoctor || isAdmin ? '/doctor/patients'
    : isAssistant ? '/assistant/patients'
    : '/reception/patients';
  const [search] = useSearchParams();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState(() => {
    const pt = search.get('patient_type');
    return pt ? { patient_type: pt } : {};
  });

  // Read deep-link query params on mount (e.g. /doctor/patients?patient_type=old)
  useEffect(() => {
    const pt = search.get('patient_type');
    if (pt && filters.patient_type !== pt) {
      setFilters((f) => ({ ...f, patient_type: pt }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const { data: meta } = useQuery({
    queryKey: ['meta-choices'],
    queryFn: metaApi.choices,
    staleTime: 5 * 60_000,
  });

  const showDoctorFilters = isDoctor || isAdmin;
  const { data: diagnosesCatalog } = useCatalogDiagnoses();
  const diagnosisOptions = useMemo(() => {
    const rows = diagnosesCatalog?.results || diagnosesCatalog || [];
    return rows.map((d) => ({
      value: String(d.id ?? d.code),
      label: i18n.language === 'ar' ? (d.name_ar || d.name_en) : (d.name_en || d.name_ar),
    }));
  }, [diagnosesCatalog, i18n.language]);

  const params = useMemo(() => {
    const p = { page, page_size: PAGE_SIZE };
    if (filters.search) p.search = filters.search;
    if (filters.gender) p.gender = filters.gender;
    if (filters.referral_source) p.referral_source = filters.referral_source;
    if (filters.governorate?.length) p.governorate = filters.governorate.join(',');
    if (!isReceptionist && filters.patient_type) p.patient_type = filters.patient_type;
    if (showDoctorFilters) {
      if (filters.age?.min != null) p.age_min = filters.age.min;
      if (filters.age?.max != null) p.age_max = filters.age.max;
      if (filters.diagnosis?.length) p.diagnosis = filters.diagnosis.join(',');
    }
    return p;
  }, [page, filters, isReceptionist, showDoctorFilters]);

  const { data, isLoading, isError } = usePatients(params);
  const rows = data?.results || [];
  const numPages =
    data?.num_pages ??
    (data?.count ? Math.max(1, Math.ceil(data.count / PAGE_SIZE)) : 1);

  const optionLabel = (o) =>
    i18n.language === 'ar' ? (o.label_ar || o.label_en || o.value) : (o.label_en || o.label_ar || o.value);

  const governorateOptions = [
    ...((meta?.governorates || []).map((o) => ({ value: o.value, label: optionLabel(o) }))),
    { value: 'foreign', label: t('patients:foreign_label') },
  ];

  const filterDescriptors = [
    { name: 'search', type: 'search', placeholder: t('patients:search_placeholder') },
    {
      name: 'gender', type: 'select', label: t('patients:filter_gender'),
      options: (meta?.genders || []).map((o) => ({ value: o.value, label: optionLabel(o) })),
      allLabel: t('common:all'),
    },
    {
      name: 'referral_source', type: 'select', label: t('patients:filter_referral'),
      options: (meta?.referral_sources || []).map((o) => ({ value: o.value, label: optionLabel(o) })),
      allLabel: t('common:all'),
    },
    {
      name: 'governorate', type: 'multiselect', label: t('patients:filter_governorate'),
      placeholder: t('patients:filter_governorate_placeholder'),
      options: governorateOptions,
    },
    ...(!isReceptionist
      ? [{
          name: 'patient_type', type: 'select', label: t('patients:filter_type'),
          options: [
            { value: 'new', label: t('enums:patient_type.new') },
            { value: 'old', label: t('enums:patient_type.old') },
          ],
          allLabel: t('common:all'),
        }]
      : []),
    ...(showDoctorFilters
      ? [
          {
            name: 'age', type: 'numberrange',
            label: t('patients:filter_age_range'),
            minPlaceholder: t('patients:age_min'),
            maxPlaceholder: t('patients:age_max'),
            min: 0,
            max: 120,
          },
          {
            name: 'diagnosis', type: 'multiselect',
            label: t('patients:filter_diagnosis'),
            placeholder: t('patients:filter_diagnosis_placeholder'),
            options: diagnosisOptions,
          },
        ]
      : []),
  ];

  const columns = [
    {
      key: 'code', header: t('patients:code'),
      cell: (p) => <code className="patient-code">{p.code}</code>,
    },
    {
      key: 'full_name', header: t('patients:full_name'),
      cell: (p) => (
        <div className="patient-cell-name">
          <span className="patient-cell-name-text">{p.full_name}</span>
          <span className="patient-cell-name-meta">
            {p.gender && <span>{t(`enums:gender.${p.gender}`)}</span>}
          </span>
        </div>
      ),
    },
    {
      key: 'primary_phone', header: t('patients:primary_phone'),
      cell: (p) => p.primary_phone ? <span dir="ltr" className="tabular-nums">{p.primary_phone}</span> : '—',
    },
    {
      key: 'age', header: t('patients:age'),
      cell: (p) => p.age ? formatAge(p.age, i18n.language) : '—',
    },
    ...(!isReceptionist
      ? [{
          key: 'patient_type', header: t('patients:patient_type'),
          cell: (p) => p.patient_type
            ? <StatusBadge namespace="patient_type" code={p.patient_type} /> : '—',
        }]
      : []),
    {
      key: 'last_visit_date', header: t('patients:last_visit'),
      cell: (p) => p.last_visit_date ? formatDate(p.last_visit_date, i18n.language) : '—',
    },
    {
      key: 'next_appointment_date', header: t('patients:next_appointment'),
      cell: (p) => p.next_appointment_date
        ? formatDate(p.next_appointment_date, i18n.language) : '—',
    },
    {
      key: 'total_visits', header: t('patients:total_visits'), align: 'center',
      cell: (p) => <span className="tabular-nums">{p.total_visits ?? 0}</span>,
    },
    {
      key: 'actions', header: '', align: 'end',
      cell: (p) => (
        <div className="patient-row-actions" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="patient-row-action"
            onClick={() => navigate(`${basePath}/${p.id}`)}
            aria-label={t('patients:view')}
          >
            <Icon name="ChevronRight" size="sm" className="icon-directional" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="patient-list-page">
      <header className="page-header">
        <div className="page-header-inner">
          <h1 className="page-title">{t('patients:list_title')}</h1>
          <p className="page-subtitle">{t('patients:title')}</p>
        </div>
        {(isReceptionist || isAdmin) && (
          <div className="page-header-actions">
            <Button
              variant="primary"
              startIcon={<Icon name="UserPlus" size="sm" />}
              onClick={() => navigate('/reception/patients/new')}
            >
              {t('patients:register')}
            </Button>
          </div>
        )}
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
          onRowClick={(p) => navigate(`${basePath}/${p.id}`)}
          emptyState={{
            title: t('patients:empty_title'),
            subtitle: t('patients:empty_subtitle'),
            icon: 'UserSearch',
          }}
        />
      )}

      <Pagination page={page} numPages={numPages} onPageChange={setPage} />
    </div>
  );
}
