import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Icon from '../../../components/shared/Icon';
import Button from '../../../components/Button';
import Modal from '../../../components/Modal';
import StatusBadge from '../../../components/shared/StatusBadge';
import SectionCard from '../../clinical/components/SectionCard';
import HistoricalFollowUpForm from '../components/HistoricalFollowUpForm';
import HardDeleteModal from '../components/HardDeleteModal';
import { useDataEntryPatient, useCreateHistoricalFollowUp, useHardDeletePatient } from '../hooks';
import { usePatientFollowUps } from '../../clinical/hooks';
import { useToast } from '../../../context/useToast';
import { formatDate, formatAge } from '../../../utils/formatters';
import './DataEntryPatient.css';

export default function DataEntryPatient() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation(['dataentry', 'patients', 'enums', 'common']);
  const { showToast } = useToast();
  const lang = i18n.language;

  const { data: patient, isLoading, isError } = useDataEntryPatient(id);
  const { data: history } = usePatientFollowUps(id);
  const createFollowUp = useCreateHistoricalFollowUp();
  const hardDelete = useHardDeletePatient();

  const [followUpOpen, setFollowUpOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (isLoading) {
    return <div className="de-patient-loading"><div className="data-table-skeleton" style={{ height: 200 }} /></div>;
  }
  if (isError || !patient) {
    return (
      <div className="card empty-state">
        <div className="empty-state-icon"><Icon name="UserX" size="lg" /></div>
        <div className="empty-state-text">{t('common:error_loading')}</div>
      </div>
    );
  }

  const phones = patient.phones || [];
  const initial = (patient.full_name || '?').trim().charAt(0).toUpperCase();
  const branchLabel = patient.branch
    ? lang === 'ar' ? (patient.branch.name_ar || patient.branch.name_en) : (patient.branch.name_en || patient.branch.name_ar)
    : '';

  const onAddFollowUp = async (values) => {
    try {
      await createFollowUp.mutateAsync({ id: patient.id, ...values });
      showToast(t('dataentry:follow_up_created'), 'success');
      setFollowUpOpen(false);
    } catch (e) {
      const code = e?.code;
      const msg = code === 'patient_per_day_conflict'
        ? t('dataentry:err_per_day_conflict')
        : e?.message || t('common:error');
      showToast(msg, 'error');
    }
  };

  const onConfirmDelete = async () => {
    try {
      await hardDelete.mutateAsync({ id: patient.id });
      showToast(t('dataentry:patient_deleted'), 'success');
      navigate('/data-entry');
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  const followUpRows = history?.results || history || [];

  return (
    <div className="de-patient-page">
      <header className="de-patient-hero">
        <Button
          variant="ghost"
          size="sm"
          startIcon={<Icon name="ArrowLeft" size="sm" className="icon-directional" />}
          onClick={() => navigate('/data-entry')}
        >
          {t('common:back')}
        </Button>
        <div className="de-patient-hero-body">
          <div className="de-patient-hero-avatar" aria-hidden>{initial}</div>
          <div>
            <div className="de-patient-hero-name">{patient.full_name}</div>
            <div className="de-patient-hero-meta">
              <code className="patient-code">{patient.code}</code>
              {patient.gender && <span>{t(`enums:gender.${patient.gender}`)}</span>}
              {patient.age && <span>{formatAge(patient.age, lang)}</span>}
              {branchLabel && (
                <span>
                  <Icon name="Lock" size="xs" />
                  {t('dataentry:clinic_immutable', { branch: branchLabel })}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="de-patient-hero-actions">
          <Button
            variant="primary"
            startIcon={<Icon name="CalendarPlus" size="sm" />}
            onClick={() => setFollowUpOpen(true)}
          >
            {t('dataentry:add_follow_up')}
          </Button>
          <Button
            variant="danger"
            startIcon={<Icon name="Trash2" size="sm" />}
            onClick={() => setDeleteOpen(true)}
          >
            {t('dataentry:hard_delete')}
          </Button>
        </div>
      </header>

      <SectionCard
        icon="Info"
        title={t('patients:demographic_info')}
        subtitle={t('dataentry:demographics_hint')}
      >
        <dl className="de-patient-dl">
          <Field label={t('patients:gender')} value={patient.gender ? t(`enums:gender.${patient.gender}`) : '—'} />
          <Field label={t('patients:date_of_birth')} value={patient.date_of_birth ? formatDate(patient.date_of_birth, lang) : '—'} />
          <Field label={t('patients:referral_source')} value={patient.referral_source ? t(`enums:referral_source.${patient.referral_source}`) : '—'} />
          <Field label={t('patients:father_occupation')} value={patient.father_occupation || '—'} />
          <Field label={t('patients:mother_occupation')} value={patient.mother_occupation || '—'} />
          <Field label={t('patients:address')} value={patient.address || '—'} fullWidth />
        </dl>
        {phones.length > 0 && (
          <ul className="de-patient-phones">
            {phones.map((p) => (
              <li key={p.id || p.number}>
                <Icon name="Phone" size="sm" />
                <span dir="ltr" className="tabular-nums">{p.number}</span>
                <span className="de-patient-phone-label">{t(`enums:phone_label.${p.label || 'mobile'}`)}</span>
                {p.is_primary && <span className="phone-primary-pill">{t('patients:phone_is_primary')}</span>}
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <SectionCard
        icon="History"
        title={t('dataentry:follow_ups_history')}
        subtitle={t('dataentry:follow_ups_history_hint', { count: followUpRows.length })}
      >
        {followUpRows.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Icon name="ClipboardList" size="lg" /></div>
            <div className="empty-state-text">{t('dataentry:no_follow_ups')}</div>
            <div className="empty-state-subtext">{t('dataentry:no_follow_ups_hint')}</div>
          </div>
        ) : (
          <ul className="de-fu-list">
            {followUpRows.map((fu) => (
              <li key={fu.id} className="de-fu-card">
                <div className="de-fu-date">
                  <Icon name="CalendarDays" size="sm" />
                  <time>{formatDate(fu.encounter_date, lang)}</time>
                </div>
                <div className="de-fu-counts">
                  {fu.symptom_count != null && (
                    <span><Icon name="Stethoscope" size="xs" /> {fu.symptom_count}</span>
                  )}
                  {fu.investigation_count != null && (
                    <span><Icon name="FlaskConical" size="xs" /> {fu.investigation_count}</span>
                  )}
                  {fu.diagnosis_count != null && (
                    <span><Icon name="ClipboardList" size="xs" /> {fu.diagnosis_count}</span>
                  )}
                </div>
                {fu.status && <StatusBadge namespace="follow_up_status" code={fu.status} />}
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <Modal
        isOpen={followUpOpen}
        onClose={() => setFollowUpOpen(false)}
        title={t('dataentry:new_historical_follow_up')}
        subtitle={t('dataentry:new_historical_subtitle')}
        size="xl"
      >
        <HistoricalFollowUpForm
          onSubmit={onAddFollowUp}
          onCancel={() => setFollowUpOpen(false)}
          submitting={createFollowUp.isPending}
        />
      </Modal>

      <HardDeleteModal
        isOpen={deleteOpen}
        patient={patient}
        onClose={() => setDeleteOpen(false)}
        onConfirm={onConfirmDelete}
        submitting={hardDelete.isPending}
      />
    </div>
  );
}

function Field({ label, value, fullWidth }) {
  return (
    <div className={`de-field-cell${fullWidth ? ' is-full' : ''}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
