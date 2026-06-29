import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FormProvider, useForm } from 'react-hook-form';
import Button from '../../../components/Button';
import Icon from '../../../components/shared/Icon';
import FiveSectionNameInput from '../../../components/shared/FiveSectionNameInput';
import { useToast } from '../../../context/useToast';
import { useCreateReservation } from '../hooks';
import { useCheckPatientExistence, usePatient } from '../../patients/hooks';
import PatientForm from '../../patients/components/PatientForm';
import PatientPicker from '../components/PatientPicker';
import CrossBranchSearch from '../components/CrossBranchSearch';
import Modal from '../../../components/Modal';
import './NewReservation.css';

/* Top-level branch on reservation type:
   - follow_up: pick existing patient → schedule.
   - new_case:  name → existence check → either pick a match (becomes follow-up)
                or continue as new → patient details + schedule.            */
export default function NewReservation() {
  const [params] = useSearchParams();
  const prefillPatient = params.get('patient');
  const [type, setType] = useState(prefillPatient ? 'follow_up' : null);

  if (!type) {
    return <ChooseType onPick={setType} />;
  }
  if (type === 'follow_up') {
    return <FollowUpFlow initialPatientId={prefillPatient} onBack={() => setType(null)} />;
  }
  return <NewCaseFlow onBack={() => setType(null)} />;
}

/* === Picker — choose the type === */
function ChooseType({ onPick }) {
  const { t } = useTranslation(['reservations', 'common', 'enums']);
  const navigate = useNavigate();
  return (
    <div className="reservation-create-page">
      <header className="page-header">
        <div className="page-header-inner">
          <Button
            variant="ghost"
            size="sm"
            startIcon={<Icon name="ArrowLeft" size="sm" className="icon-directional" />}
            onClick={() => navigate('/reception/reservations')}
          >
            {t('reservations:back_to_queue')}
          </Button>
          <h1 className="page-title">{t('reservations:new')}</h1>
          <p className="page-subtitle">{t('reservations:new_subtitle')}</p>
        </div>
      </header>

      <div className="reservation-type-grid">
        <button
          type="button"
          className="reservation-type-card reservation-type-card-new"
          onClick={() => onPick('new_case')}
        >
          <div className="reservation-type-card-icon"><Icon name="UserPlus" size="xl" /></div>
          <div className="reservation-type-card-title">{t('enums:reservation_type.new_case')}</div>
          <div className="reservation-type-card-sub">{t('reservations:step_existence')}</div>
        </button>
        <button
          type="button"
          className="reservation-type-card reservation-type-card-followup"
          onClick={() => onPick('follow_up')}
        >
          <div className="reservation-type-card-icon"><Icon name="UserCheck" size="xl" /></div>
          <div className="reservation-type-card-title">{t('enums:reservation_type.follow_up')}</div>
          <div className="reservation-type-card-sub">{t('reservations:search_existing_patient')}</div>
        </button>
      </div>
    </div>
  );
}

/* === Follow-up flow — pick patient + schedule === */
function FollowUpFlow({ initialPatientId, onBack }) {
  const { t, i18n } = useTranslation(['reservations', 'patients', 'common']);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const create = useCreateReservation();
  const prefill = usePatient(initialPatientId);
  const lang = i18n.language;
  const [patient, setPatient] = useState(prefill.data || null);
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [err, setErr] = useState('');
  const [crossOpen, setCrossOpen] = useState(false);

  // If the initial patient query resolves later, sync once
  if (initialPatientId && prefill.data && !patient) {
    setPatient(prefill.data);
  }

  const isGuest = !!(patient?.home_branch || patient?.is_guest);
  const guestBranchLabel = (b) => b ? (lang === 'ar' ? (b.name_ar || b.name_en) : (b.name_en || b.name_ar)) : '';

  const submit = async () => {
    setErr('');
    if (!patient) { setErr(t('reservations:select_patient')); return; }
    if (!date) { setErr(t('validation:required')); return; }
    try {
      await create.mutateAsync({
        reservation_type: 'follow_up',
        patient: patient.id,
        reserved_date: date,
        reserved_time: time || null,
        notes: notes || '',
      });
      showToast(t('common:saved'), 'success');
      navigate('/reception/reservations');
    } catch (e) {
      setErr(e?.message || t('common:error'));
    }
  };

  return (
    <div className="reservation-create-page">
      <header className="page-header">
        <div className="page-header-inner">
          <Button variant="ghost" size="sm"
            startIcon={<Icon name="ArrowLeft" size="sm" className="icon-directional" />}
            onClick={onBack}
          >
            {t('common:back')}
          </Button>
          <h1 className="page-title">{t('enums:reservation_type.follow_up')}</h1>
        </div>
      </header>

      <div className="reservation-section">
        <div className="reservation-section-head">
          <h3>{t('reservations:select_patient')}</h3>
          <Button
            size="sm"
            variant="secondary"
            startIcon={<Icon name="MapPin" size="sm" />}
            onClick={() => setCrossOpen(true)}
          >
            {t('reservations:cross_branch_button')}
          </Button>
        </div>
        <PatientPicker value={patient} onChange={setPatient} />
        {patient && (
          <div className={`reservation-selected-patient ${isGuest ? 'is-guest' : ''}`}>
            <Icon name={isGuest ? 'MapPin' : 'CheckCircle2'} size="sm" />
            <span>
              <strong>{patient.full_name}</strong> ·{' '}
              <code className="patient-code">{patient.code}</code>
              {isGuest && (
                <span className="reservation-guest-pill">
                  <Icon name="Plane" size="xs" />
                  {t('reservations:guest_home_branch', { branch: guestBranchLabel(patient.home_branch) })}
                </span>
              )}
            </span>
          </div>
        )}
      </div>

      <Modal
        isOpen={crossOpen}
        onClose={() => setCrossOpen(false)}
        title={t('reservations:cross_branch_title')}
        subtitle={t('reservations:cross_branch_subtitle')}
        size="lg"
      >
        <CrossBranchSearch
          onPick={(p) => { setPatient(p); setCrossOpen(false); }}
          onCancel={() => setCrossOpen(false)}
        />
      </Modal>

      <div className="reservation-section">
        <h3>{t('reservations:step_schedule')}</h3>
        <div className="form-section">
          <div className="form-field">
            <label htmlFor="r-date">{t('reservations:scheduled_date')}</label>
            <input id="r-date" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="form-field">
            <label htmlFor="r-time">{t('reservations:scheduled_time')}</label>
            <input id="r-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
        </div>
        <div className="form-field" style={{ marginBlockStart: '0.75rem' }}>
          <label htmlFor="r-notes">{t('reservations:notes')}</label>
          <textarea id="r-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
      </div>

      {err && (
        <div className="patient-form-error" role="alert">
          <Icon name="AlertTriangle" size="sm" />
          <span>{err}</span>
        </div>
      )}

      <div className="reservation-create-actions">
        <Button variant="ghost" onClick={onBack}>{t('common:cancel')}</Button>
        <Button
          variant="primary"
          loading={create.isPending}
          startIcon={<Icon name="CalendarCheck" size="sm" />}
          onClick={submit}
        >
          {t('reservations:create')}
        </Button>
      </div>
    </div>
  );
}

/* === New case flow — name → existence check → details → schedule === */
function NewCaseFlow({ onBack }) {
  const { t } = useTranslation(['reservations', 'patients', 'common']);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const checker = useCheckPatientExistence();
  const create = useCreateReservation();

  const [step, setStep] = useState(1);
  const [matches, setMatches] = useState(null);
  const [identity, setIdentity] = useState(null);
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [err, setErr] = useState('');

  /* Step 1 form: name (5 sections) + optional first phone */
  const nameForm = useForm({
    defaultValues: { name_1: '', name_2: '', name_3: '', name_4: '', name_5: '', phone: '' },
  });

  const runCheck = nameForm.handleSubmit(async (values) => {
    setErr('');
    try {
      const res = await checker.mutateAsync({
        name_1: values.name_1, name_2: values.name_2, name_3: values.name_3,
        name_4: values.name_4, name_5: values.name_5,
        phone: values.phone || undefined,
      });
      setIdentity({ ...values });
      setMatches(res?.matches || []);
      setStep(2);
    } catch (e) {
      setErr(e?.message || t('common:error'));
    }
  });

  /* Step 3 — submit new patient + reservation */
  const submitReservation = async (patientPayload) => {
    setErr('');
    if (!date) { setErr(t('validation:required')); return; }
    try {
      await create.mutateAsync({
        reservation_type: 'new_case',
        patient_data: patientPayload,
        reserved_date: date,
        reserved_time: time || null,
        notes: notes || '',
      });
      showToast(t('common:saved'), 'success');
      navigate('/reception/reservations');
    } catch (e) {
      if (e?.code === 'patient_already_exists' && e?.fields?.matches) {
        setMatches(e.fields.matches);
        setStep(2);
      } else if (e?.code === 'patient_duplicate_name' || e?.status === 409) {
        const existingCode = e?.fields?.existing_code?.[0];
        setErr(
          existingCode
            ? t('patients:duplicate_name_with_code', { code: existingCode })
            : t('patients:duplicate_name'),
        );
      } else {
        setErr(e?.message || t('common:error'));
      }
    }
  };

  return (
    <div className="reservation-create-page">
      <header className="page-header">
        <div className="page-header-inner">
          <Button variant="ghost" size="sm"
            startIcon={<Icon name="ArrowLeft" size="sm" className="icon-directional" />}
            onClick={onBack}
          >
            {t('common:back')}
          </Button>
          <h1 className="page-title">{t('enums:reservation_type.new_case')}</h1>
        </div>
      </header>

      <Stepper step={step} />

      {step === 1 && (
        <FormProvider {...nameForm}>
          <form className="reservation-section" onSubmit={runCheck}>
            <h3>{t('reservations:step_existence')}</h3>
            <FiveSectionNameInput name="name" showPreview={false} />
            <div className="form-field" style={{ marginBlockStart: '0.75rem', maxWidth: 320 }}>
              <label htmlFor="phone">{t('patients:phone_number')}</label>
              <input id="phone" type="tel" dir="ltr" {...nameForm.register('phone')} />
            </div>

            {err && <div className="patient-form-error"><Icon name="AlertTriangle" size="sm" /><span>{err}</span></div>}

            <div className="reservation-create-actions">
              <Button variant="ghost" type="button" onClick={onBack}>{t('common:cancel')}</Button>
              <Button
                type="submit"
                variant="primary"
                loading={checker.isPending}
                startIcon={<Icon name="Search" size="sm" />}
              >
                {checker.isPending ? t('reservations:checking') : t('common:next')}
              </Button>
            </div>
          </form>
        </FormProvider>
      )}

      {step === 2 && (
        <div className="reservation-section">
          {matches && matches.length > 0 ? (
            <>
              <h3>{t('reservations:match_panel_title')}</h3>
              <p className="reservation-section-subtitle">{t('reservations:match_panel_subtitle')}</p>
              <ul className="reservation-match-list">
                {matches.map((m) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      className="patient-picker-item"
                      onClick={() => navigate(`/reception/patients/${m.id}`)}
                    >
                      <div className="patient-picker-item-avatar">
                        {(m.full_name || '?').trim().charAt(0).toUpperCase()}
                      </div>
                      <div className="patient-picker-item-body">
                        <div className="patient-picker-item-name">{m.full_name}</div>
                        <div className="patient-picker-item-meta">
                          <code className="patient-code">{m.code}</code>
                          {m.primary_phone && <span dir="ltr" className="tabular-nums">{m.primary_phone}</span>}
                        </div>
                      </div>
                      <Icon name="ChevronRight" size="sm" className="icon-directional" />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="reservation-create-actions">
                <Button variant="ghost" onClick={() => setStep(1)}>{t('common:back')}</Button>
                <Button
                  variant="secondary"
                  startIcon={<Icon name="UserPlus" size="sm" />}
                  onClick={() => setStep(3)}
                >
                  {t('reservations:truly_new')}
                </Button>
              </div>
            </>
          ) : (
            <>
              <h3>{t('common:no_results')}</h3>
              <p className="reservation-section-subtitle">{t('reservations:no_matches_continue')}</p>
              <div className="reservation-create-actions">
                <Button variant="ghost" onClick={() => setStep(1)}>{t('common:back')}</Button>
                <Button
                  variant="primary"
                  startIcon={<Icon name="ArrowRight" size="sm" className="icon-directional" />}
                  onClick={() => setStep(3)}
                >
                  {t('common:next')}
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {step === 3 && (
        <>
          <PatientForm
            defaultValues={{
              name_1: identity?.name_1 || '', name_2: identity?.name_2 || '', name_3: identity?.name_3 || '',
              name_4: identity?.name_4 || '', name_5: identity?.name_5 || '',
              phones: identity?.phone
                ? [{ number: identity.phone, label: 'mobile', is_primary: true }]
                : [{ number: '', label: 'mobile', is_primary: true }],
            }}
            onSubmit={async (payload) => { setIdentity({ ...identity, payload }); setStep(4); }}
            submitting={false}
            submitLabel={t('common:next')}
            showCancel
            onCancel={() => setStep(2)}
            enableDuplicateCheck
          />
        </>
      )}

      {step === 4 && (
        <div className="reservation-section">
          <h3>{t('reservations:step_schedule')}</h3>
          <div className="form-section">
            <div className="form-field">
              <label htmlFor="nr-date">{t('reservations:scheduled_date')}</label>
              <input id="nr-date" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="form-field">
              <label htmlFor="nr-time">{t('reservations:scheduled_time')}</label>
              <input id="nr-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
          </div>
          <div className="form-field" style={{ marginBlockStart: '0.75rem' }}>
            <label htmlFor="nr-notes">{t('reservations:notes')}</label>
            <textarea id="nr-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          {err && <div className="patient-form-error"><Icon name="AlertTriangle" size="sm" /><span>{err}</span></div>}

          <div className="reservation-create-actions">
            <Button variant="ghost" onClick={() => setStep(3)}>{t('common:back')}</Button>
            <Button
              variant="primary"
              loading={create.isPending}
              startIcon={<Icon name="CalendarCheck" size="sm" />}
              onClick={() => submitReservation(identity?.payload)}
            >
              {t('reservations:create')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Stepper({ step }) {
  const { t } = useTranslation('reservations');
  const steps = [
    { n: 1, label: t('step_existence'), icon: 'Search' },
    { n: 2, label: t('step_existence'), icon: 'UsersRound' },
    { n: 3, label: t('step_details'), icon: 'ClipboardList' },
    { n: 4, label: t('step_schedule'), icon: 'CalendarDays' },
  ];
  return (
    <ol className="reservation-stepper">
      {steps.map((s, i) => {
        const status = step > s.n ? 'done' : step === s.n ? 'active' : 'pending';
        return (
          <li key={s.n} className={`reservation-step reservation-step-${status}`}>
            <div className="reservation-step-bullet">
              {status === 'done' ? <Icon name="Check" size="sm" /> : s.n}
            </div>
            <span>{s.label}</span>
            {i < steps.length - 1 && <span className="reservation-step-bar" />}
          </li>
        );
      })}
    </ol>
  );
}
