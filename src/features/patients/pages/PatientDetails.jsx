import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/Button';
import Icon from '../../../components/shared/Icon';
import StatusBadge from '../../../components/shared/StatusBadge';
import PatientForm from '../components/PatientForm';
import PatientHistoryTabs from '../components/PatientHistoryTabs';
import { usePatient, useUpdatePatient } from '../hooks';
import { useAuth } from '../../auth/useAuth';
import { useToast } from '../../../context/useToast';
import { formatDate, formatAge } from '../../../utils/formatters';
import './PatientDetails.css';

export default function PatientDetails() {
  const { id } = useParams();
  const { t, i18n } = useTranslation(['patients', 'common', 'enums', 'reservations']);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { isReceptionist, isDoctor, isAdmin, isAssistant } = useAuth();
  const { data: patient, isLoading, isError } = usePatient(id);
  const update = useUpdatePatient(id);
  const [editing, setEditing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  /* Clinical history is visible to anyone who can see clinical data
     (doctor, admin, assistant). Receptionists stay demographics-only. */
  const showClinical = isDoctor || isAdmin || isAssistant;

  const backPath = isDoctor || isAdmin ? '/doctor/patients'
    : isAssistant ? '/assistant/patients'
    : '/reception/patients';

  const reservationPath = `/reception/reservations/new?patient=${id}`;

  if (isLoading) {
    return (
      <div className="patient-details-loading">
        <div className="data-table-skeleton" style={{ height: 32, width: 280 }} />
      </div>
    );
  }
  if (isError || !patient) {
    return (
      <div className="card empty-state">
        <div className="empty-state-icon"><Icon name="UserX" size="lg" /></div>
        <div className="empty-state-text">{t('common:error_loading')}</div>
      </div>
    );
  }

  const handleUpdate = async (values) => {
    setErrorMessage('');
    try {
      await update.mutateAsync(values);
      showToast(t('patients:saved'), 'success');
      setEditing(false);
    } catch (e) {
      if (e?.code === 'patient_duplicate_name' || e?.status === 409) {
        const existingCode = e?.fields?.existing_code?.[0];
        setErrorMessage(
          existingCode
            ? t('patients:duplicate_name_with_code', { code: existingCode })
            : t('patients:duplicate_name'),
        );
      } else if (e?.fields && Object.keys(e.fields).length) {
        const first = Object.values(e.fields)[0]?.[0];
        setErrorMessage(first || e.message || t('common:error'));
      } else {
        setErrorMessage(e?.message || t('common:error'));
      }
    }
  };

  const phones = patient.phones || [];
  const formDefaults = {
    name_1: patient.name_1 || '',
    name_2: patient.name_2 || '',
    name_3: patient.name_3 || '',
    name_4: patient.name_4 || '',
    name_5: patient.name_5 || '',
    date_of_birth: patient.date_of_birth || '',
    gender: patient.gender || '',
    referral_source: patient.referral_source || '',
    address: patient.address || '',
    father_occupation: patient.father_occupation || '',
    mother_occupation: patient.mother_occupation || '',
    governorate: patient.governorate || '',
    is_foreign: !!patient.is_foreign,
    phones: phones.length
      ? phones.map((p) => ({ number: p.number, label: p.label, is_primary: !!p.is_primary }))
      : [{ number: '', label: 'mobile', is_primary: true }],
  };

  return (
    <div className="patient-details-page">
      <header className="patient-details-hero">
        <div className="patient-details-hero-left">
          <Button
            variant="ghost"
            size="sm"
            startIcon={<Icon name="ArrowLeft" size="sm" className="icon-directional" />}
            onClick={() => navigate(backPath)}
          >
            {t('patients:back_to_list')}
          </Button>
          <div className="patient-details-hero-name">
            <div className="patient-details-avatar" aria-hidden>
              {(patient.full_name || '?').trim().charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="patient-details-name">{patient.full_name}</div>
              <div className="patient-details-meta">
                <code className="patient-code">{patient.code}</code>
                {patient.patient_type && (
                  <StatusBadge namespace="patient_type" code={patient.patient_type} />
                )}
                {patient.gender && <span>{t(`enums:gender.${patient.gender}`)}</span>}
                {patient.age && <span>{formatAge(patient.age, i18n.language)}</span>}
              </div>
            </div>
          </div>
        </div>
        <div className="patient-details-hero-actions">
          {!editing && (
            <Button
              variant="secondary"
              startIcon={<Icon name="Pencil" size="sm" />}
              onClick={() => setEditing(true)}
            >
              {t('patients:edit')}
            </Button>
          )}
          {(isReceptionist || isAdmin) && (
            <Button
              variant="primary"
              startIcon={<Icon name="CalendarPlus" size="sm" />}
              onClick={() => navigate(reservationPath)}
            >
              {t('patients:new_reservation')}
            </Button>
          )}
        </div>
      </header>

      {!editing ? (
        <>
        <div className="patient-details-grid">
          <section className="card">
            <div className="card-header"><div className="card-title">{t('patients:demographic_info')}</div></div>
            <dl className="patient-details-dl">
              <Field label={t('patients:full_name')} value={patient.full_name} />
              <Field label={t('patients:gender')}
                value={patient.gender ? t(`enums:gender.${patient.gender}`) : '—'} />
              <Field label={t('patients:date_of_birth')}
                value={patient.date_of_birth ? formatDate(patient.date_of_birth, i18n.language) : '—'} />
              <Field label={t('patients:age')}
                value={patient.age ? formatAge(patient.age, i18n.language) : '—'} />
              <Field label={t('patients:referral_source')}
                value={patient.referral_source ? t(`enums:referral_source.${patient.referral_source}`) : '—'} />
              <Field label={t('patients:branch')}
                value={
                  patient.branch
                    ? (i18n.language === 'ar' ? patient.branch.name_ar : patient.branch.name_en) || patient.branch.code
                    : '—'
                } />
              <Field
                label={t('patients:region')}
                value={
                  patient.is_foreign
                    ? t('patients:foreign_label')
                    : patient.governorate
                      ? t(`enums:governorate.${patient.governorate}`, { defaultValue: patient.governorate })
                      : '—'
                }
              />
              <Field label={t('patients:address')} value={patient.address || '—'} fullWidth />
              <Field label={t('patients:father_occupation')} value={patient.father_occupation || '—'} />
              <Field label={t('patients:mother_occupation')} value={patient.mother_occupation || '—'} />
            </dl>
          </section>

          <section className="card">
            <div className="card-header"><div className="card-title">{t('patients:phones')}</div></div>
            {phones.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon"><Icon name="PhoneOff" size="lg" /></div>
                <div className="empty-state-text">—</div>
              </div>
            ) : (
              <ul className="patient-phone-list">
                {phones.map((p) => (
                  <li key={p.id || p.number} className="patient-phone-row">
                    <Icon name="Phone" size="sm" />
                    <span dir="ltr" className="tabular-nums">{p.number}</span>
                    <span className="patient-phone-label">{t(`enums:phone_label.${p.label || 'mobile'}`)}</span>
                    {p.is_primary && <span className="patient-phone-primary">{t('patients:phone_is_primary')}</span>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card">
            <div className="card-header"><div className="card-title">{t('patients:scheduling_info')}</div></div>
            <div className="patient-stats">
              <Stat icon="CalendarCheck" label={t('patients:last_visit')}
                value={patient.last_visit_date ? formatDate(patient.last_visit_date, i18n.language) : '—'} />
              <Stat icon="CalendarClock" label={t('patients:next_appointment')}
                value={patient.next_appointment_date ? formatDate(patient.next_appointment_date, i18n.language) : '—'} />
              <Stat icon="ListChecks" label={t('patients:total_visits')}
                value={patient.total_visits ?? 0} />
            </div>
          </section>
        </div>
        {showClinical && <PatientHistoryTabs patient={patient} />}
        </>
      ) : (
        <PatientForm
          defaultValues={formDefaults}
          onSubmit={handleUpdate}
          submitting={update.isPending}
          submitLabel={t('common:save')}
          showCancel
          onCancel={() => setEditing(false)}
          errorMessage={errorMessage}
        />
      )}
    </div>
  );
}

function Field({ label, value, fullWidth }) {
  return (
    <div className={`patient-details-field${fullWidth ? ' patient-details-field-full' : ''}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div className="patient-stat">
      <div className="patient-stat-icon"><Icon name={icon} size="md" /></div>
      <div className="patient-stat-body">
        <div className="patient-stat-label">{label}</div>
        <div className="patient-stat-value">{value}</div>
      </div>
    </div>
  );
}
