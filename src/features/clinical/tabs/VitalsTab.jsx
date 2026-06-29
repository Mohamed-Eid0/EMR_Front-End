import { useEffect, useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import Icon from '../../../components/shared/Icon';
import Button from '../../../components/Button';
import Timeline from '../../../components/shared/Timeline';
import GrowthChart from '../../../components/shared/GrowthChart';
import SectionCard from '../components/SectionCard';
import { useUpsertVitals, usePatientTimeline } from '../hooks';
import { useToast } from '../../../context/useToast';
import { formatDate } from '../../../utils/formatters';
import './VitalsTab.css';

/* VitalsTab — current visit upsert + history timeline. */
export default function VitalsTab({ followUp, canEdit }) {
  const { t, i18n } = useTranslation(['clinical', 'common']);
  const { showToast } = useToast();
  const upsert = useUpsertVitals();
  const lang = i18n.language;
  const current = followUp?.vitals || null;
  const [editing, setEditing] = useState(!current);

  const { data: history } = usePatientTimeline(followUp?.patient?.id, 'vitals');

  // Pull patient's DOB and (if no manual age yet) compute the age at the
  // encounter date so the assistant doesn't have to retype it.
  const dob = followUp?.patient?.date_of_birth || followUp?.patient?.dob;
  const encounterDate = followUp?.encounter_date;
  const computedAge = useMemo(() => computeAge(dob, encounterDate), [dob, encounterDate]);

  const defaults = useMemo(() => ({
    age_years: current?.age_years ?? computedAge?.years ?? '',
    age_months: current?.age_months ?? computedAge?.months ?? '',
    weight_kg: current?.weight_kg ?? '',
    height_cm: current?.height_cm ?? '',
    head_circumference_cm: current?.head_circumference_cm ?? '',
    temperature_c: current?.temperature_c ?? '',
    notes: current?.notes ?? '',
  }), [current, computedAge]);

  const { register, handleSubmit, reset } = useForm({ defaultValues: defaults });

  // Reset the form whenever defaults shift (e.g. when patient DOB loads after
  // the first render or the user opens a different follow-up). Without this,
  // the auto-filled age would never reach the inputs.
  useEffect(() => {
    reset(defaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaults.age_years, defaults.age_months, current?.id]);

  const onSubmit = async (values) => {
    const payload = {};
    Object.entries(values).forEach(([k, v]) => {
      if (v === '' || v == null) return;
      if (k === 'notes') payload[k] = v;
      else payload[k] = Number(v);
    });
    try {
      await upsert.mutateAsync({ followUpId: followUp.id, ...payload });
      showToast(t('common:saved'), 'success');
      setEditing(false);
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  const onCancel = () => {
    reset(defaults);
    setEditing(false);
  };

  const historyRows = useMemo(() => {
    const raw = Array.isArray(history) ? history : (history?.items || history?.results || []);
    return raw.filter((r) => r && (r.vitals || r.weight_kg != null));
  }, [history]);

  const timelineItems = historyRows.map((row) => ({
    id: row.follow_up_id || row.id || row.encounter_date,
    date: formatDate(row.encounter_date, lang),
    title: t('clinical:vitals_snapshot'),
    icon: 'HeartPulse',
    tone: 'brand',
    children: <VitalRow vitals={row.vitals || row} />,
  }));

  const seriesFor = (key) =>
    historyRows.map((r) => ({ x: r.encounter_date, y: (r.vitals || r)?.[key] }));

  return (
    <div className="vitals-tab">
      <SectionCard
        icon="Activity"
        title={t('clinical:vitals_current')}
        subtitle={editing ? t('clinical:vitals_current_edit_hint') : t('clinical:vitals_current_show_hint')}
        tone="brand"
        action={
          !editing && canEdit && (
            <Button
              variant="secondary"
              size="sm"
              startIcon={<Icon name="Pencil" size="xs" />}
              onClick={() => setEditing(true)}
            >
              {t('clinical:edit')}
            </Button>
          )
        }
      >
        {!editing && !current && (
          <EmptyCreate
            onCreate={() => setEditing(true)}
            label={t('clinical:vitals_empty_create')}
            disabled={!canEdit}
          />
        )}
        {!editing && current && <VitalRow vitals={current} />}
        {editing && (
          <form onSubmit={handleSubmit(onSubmit)} className="vitals-form">
            <div className="vitals-grid">
              <Field label={t('clinical:age_years')} suffix="y">
                <input type="number" step="1" {...register('age_years')} />
              </Field>
              <Field label={t('clinical:age_months')} suffix="m">
                <input type="number" step="1" {...register('age_months')} />
              </Field>
              <Field label={t('clinical:weight_kg')} suffix="kg">
                <input type="number" step="0.1" {...register('weight_kg')} />
              </Field>
              <Field label={t('clinical:height_cm')} suffix="cm">
                <input type="number" step="0.1" {...register('height_cm')} />
              </Field>
              <Field label={t('clinical:head_circumference_cm')} suffix="cm">
                <input type="number" step="0.1" {...register('head_circumference_cm')} />
              </Field>
              <Field label={t('clinical:temperature_c')} suffix="°C">
                <input type="number" step="0.1" {...register('temperature_c')} />
              </Field>
            </div>
            <label className="form-field">
              <span>{t('clinical:notes')}</span>
              <textarea rows={2} {...register('notes')} />
            </label>
            <div className="vitals-form-actions">
              {current && (
                <Button type="button" variant="ghost" onClick={onCancel}>
                  {t('common:cancel')}
                </Button>
              )}
              <Button
                type="submit"
                variant="primary"
                loading={upsert.isPending}
                startIcon={<Icon name="Save" size="sm" />}
              >
                {t('common:save')}
              </Button>
            </div>
          </form>
        )}
      </SectionCard>

      {historyRows.length > 0 && (
        <SectionCard
          icon="TrendingUp"
          title={t('clinical:growth_charts')}
          subtitle={t('clinical:growth_charts_hint')}
        >
          <div className="growth-grid">
            <GrowthChart
              points={seriesFor('weight_kg')}
              label={t('clinical:weight_kg')}
              unit="kg"
              icon="Scale"
            />
            <GrowthChart
              points={seriesFor('height_cm')}
              label={t('clinical:height_cm')}
              unit="cm"
              icon="Ruler"
            />
            <GrowthChart
              points={seriesFor('head_circumference_cm')}
              label={t('clinical:head_circumference_cm')}
              unit="cm"
              icon="CircleDot"
            />
          </div>
        </SectionCard>
      )}

      <SectionCard
        icon="History"
        title={t('clinical:vitals_history')}
        subtitle={t('clinical:history_chronological_hint')}
      >
        <Timeline items={timelineItems} emptyText={t('clinical:no_history')} icon="HeartPulse" />
      </SectionCard>
    </div>
  );
}

function computeAge(dob, atDate) {
  if (!dob) return null;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return null;
  const ref = atDate ? new Date(atDate) : new Date();
  if (Number.isNaN(ref.getTime())) return null;
  let years = ref.getFullYear() - d.getFullYear();
  let months = ref.getMonth() - d.getMonth();
  if (ref.getDate() < d.getDate()) months -= 1;
  if (months < 0) { years -= 1; months += 12; }
  if (years < 0) return null;
  return { years, months };
}

function Field({ label, suffix, children }) {
  return (
    <label className="form-field vitals-field">
      <span>{label}</span>
      <div className="vitals-input">
        {children}
        {suffix && <span className="vitals-suffix">{suffix}</span>}
      </div>
    </label>
  );
}

function VitalRow({ vitals }) {
  const { t } = useTranslation('clinical');
  if (!vitals) return null;
  const cells = [
    { k: 'weight_kg', label: t('weight_kg'), suffix: 'kg', icon: 'Scale' },
    { k: 'height_cm', label: t('height_cm'), suffix: 'cm', icon: 'Ruler' },
    { k: 'head_circumference_cm', label: t('head_circumference_cm'), suffix: 'cm', icon: 'CircleDot' },
    { k: 'temperature_c', label: t('temperature_c'), suffix: '°C', icon: 'Thermometer' },
  ];
  return (
    <div className="vital-show">
      <div className="vital-row">
        {cells.map((c) => (
          <div key={c.k} className="vital-cell">
            <div className="vital-cell-icon"><Icon name={c.icon} size="sm" /></div>
            <div className="vital-cell-body">
              <div className="vital-cell-label">{c.label}</div>
              <div className="vital-cell-value">
                {vitals[c.k] != null ? (
                  <>
                    <bdi>{vitals[c.k]}</bdi> <span className="vital-cell-suffix">{c.suffix}</span>
                  </>
                ) : (
                  '—'
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      {(vitals.age_years != null || vitals.age_months != null) && (
        <div className="vital-age">
          <Icon name="Cake" size="xs" />
          {vitals.age_years ? `${vitals.age_years}y` : ''}
          {vitals.age_months ? ` ${vitals.age_months}m` : ''}
        </div>
      )}
      {vitals.notes && <div className="vital-notes">{vitals.notes}</div>}
    </div>
  );
}

function EmptyCreate({ onCreate, label, disabled }) {
  const { t } = useTranslation('common');
  return (
    <div className="vitals-empty">
      <Icon name="Stethoscope" size="lg" className="vitals-empty-icon" />
      <p>{label}</p>
      {!disabled && (
        <Button
          variant="primary"
          size="sm"
          startIcon={<Icon name="Plus" size="sm" />}
          onClick={onCreate}
        >
          {t('create')}
        </Button>
      )}
    </div>
  );
}
