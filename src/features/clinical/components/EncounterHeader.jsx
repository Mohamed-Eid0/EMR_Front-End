import { useTranslation } from 'react-i18next';
import Icon from '../../../components/shared/Icon';
import StatusBadge from '../../../components/shared/StatusBadge';
import Button from '../../../components/Button';
import { formatDate, formatAge } from '../../../utils/formatters';
import './EncounterHeader.css';

/* EncounterHeader — patient identity + visit context.
   Props: { followUp, onBack, onComplete, canComplete } */
export default function EncounterHeader({ followUp, onBack, onComplete, canComplete }) {
  const { t, i18n } = useTranslation(['clinical', 'patients', 'enums']);
  const patient = followUp?.patient || {};
  const branch = followUp?.branch || patient.branch || null;
  const lang = i18n.language;
  const initial = (patient.full_name || '?').trim().charAt(0).toUpperCase();

  return (
    <header className="enc-hero">
      <div className="enc-hero-glow" aria-hidden />
      <div className="enc-hero-top">
        {onBack && (
          <Button
            variant="ghost"
            size="sm"
            startIcon={<Icon name="ArrowLeft" size="sm" className="icon-directional" />}
            onClick={onBack}
          >
            {t('clinical:back')}
          </Button>
        )}
        <div className="enc-hero-tags">
          {followUp?.encounter_date && (
            <span className="enc-tag enc-tag-date">
              <Icon name="CalendarDays" size="xs" />
              {formatDate(followUp.encounter_date, lang)}
            </span>
          )}
          {followUp?.status && (
            <StatusBadge namespace="follow_up_status" code={followUp.status} />
          )}
          {followUp?.is_guest && (
            <span className="enc-tag enc-tag-guest">
              <Icon name="MapPin" size="xs" />
              {t('clinical:guest_home_branch', {
                branch: followUp.home_branch
                  ? (lang === 'ar' ? followUp.home_branch.name_ar : followUp.home_branch.name_en) || followUp.home_branch.code
                  : '',
              })}
            </span>
          )}
        </div>
      </div>

      <div className="enc-hero-body">
        <div className="enc-hero-identity">
          <div className="enc-hero-avatar" aria-hidden>{initial}</div>
          <div>
            <div className="enc-hero-name">{patient.full_name}</div>
            <div className="enc-hero-meta">
              {patient.code && <code className="patient-code">{patient.code}</code>}
              {patient.patient_type && (
                <StatusBadge namespace="patient_type" code={patient.patient_type} />
              )}
              {patient.gender && <span>{t(`enums:gender.${patient.gender}`)}</span>}
              {patient.age && <span>{formatAge(patient.age, lang)}</span>}
              {patient.primary_phone && (
                <span dir="ltr" className="tabular-nums enc-hero-phone">
                  <Icon name="Phone" size="xs" />
                  {patient.primary_phone}
                </span>
              )}
              {branch && (
                <span className="enc-hero-branch">
                  <Icon name="Building2" size="xs" />
                  {lang === 'ar' ? (branch.name_ar || branch.name_en) : (branch.name_en || branch.name_ar)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="enc-hero-stats">
          <Stat
            icon="ListChecks"
            label={t('patients:total_visits')}
            value={patient.total_visits ?? 0}
          />
          <Stat
            icon="History"
            label={t('patients:last_visit')}
            value={patient.last_visit_date ? formatDate(patient.last_visit_date, lang) : '—'}
          />
          <Stat
            icon="Activity"
            label={t('clinical:current_encounter')}
            value={followUp?.encounter_date ? formatDate(followUp.encounter_date, lang) : '—'}
          />
        </div>

        {onComplete && canComplete && followUp?.status !== 'completed' && (
          <Button
            variant="primary"
            startIcon={<Icon name="CheckCircle2" size="sm" />}
            onClick={onComplete}
          >
            {t('clinical:complete_visit')}
          </Button>
        )}
      </div>
    </header>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div className="enc-stat">
      <div className="enc-stat-icon"><Icon name={icon} size="sm" /></div>
      <div className="enc-stat-body">
        <div className="enc-stat-label">{label}</div>
        <div className="enc-stat-value">{value}</div>
      </div>
    </div>
  );
}
