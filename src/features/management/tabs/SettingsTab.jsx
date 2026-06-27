import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/Button';
import Icon from '../../../components/shared/Icon';
import SectionCard from '../../clinical/components/SectionCard';
import { useClinicSettings, useUpdateClinicSettings } from '../hooks';
import { useToast } from '../../../context/useToast';
import './SettingsTab.css';

export default function SettingsTab() {
  const { t } = useTranslation(['management', 'common']);
  const { data: settings, isLoading } = useClinicSettings();
  const update = useUpdateClinicSettings();

  if (isLoading || !settings) {
    return <div className="card empty-state"><Icon name="Loader2" size="lg" className="att-spin" /></div>;
  }

  return <SettingsForm key={settings.updated_at || 'init'} settings={settings} update={update} t={t} />;
}

function SettingsForm({ settings, update, t }) {
  const { showToast } = useToast();
  const [threshold, setThreshold] = useState(settings.old_patient_min_visits ?? 2);
  const [autoSaveTreatment, setAutoSaveTreatment] = useState(!!settings.auto_save_treatment_catalog);
  const [autoSaveCustomDx, setAutoSaveCustomDx] = useState(!!settings.auto_save_custom_diagnoses);
  const [dirty, setDirty] = useState(false);

  const onSave = async () => {
    if (threshold < 1) {
      showToast(t('management:err_threshold_min_1'), 'error');
      return;
    }
    try {
      await update.mutateAsync({
        old_patient_min_visits: Number(threshold),
        auto_save_treatment_catalog: autoSaveTreatment,
        auto_save_custom_diagnoses: autoSaveCustomDx,
      });
      showToast(t('common:saved'), 'success');
      setDirty(false);
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  return (
    <div className="settings-tab">
      <SectionCard
        icon="Users"
        title={t('management:old_patient_threshold')}
        subtitle={t('management:old_patient_threshold_hint')}
        tone="brand"
      >
        <div className="settings-row">
          <label className="settings-field">
            <span>
              <Icon name="Repeat2" size="xs" />
              {t('management:visits_required')}
            </span>
            <div className="settings-stepper">
              <button
                type="button"
                onClick={() => { setThreshold((n) => Math.max(1, n - 1)); setDirty(true); }}
                aria-label={t('common:remove')}
              >
                <Icon name="Minus" size="sm" />
              </button>
              <input
                type="number"
                min={1}
                value={threshold}
                onChange={(e) => { setThreshold(Number(e.target.value) || 1); setDirty(true); }}
              />
              <button
                type="button"
                onClick={() => { setThreshold((n) => n + 1); setDirty(true); }}
                aria-label={t('common:create')}
              >
                <Icon name="Plus" size="sm" />
              </button>
            </div>
          </label>
          <div className="settings-hint">
            <Icon name="Info" size="xs" />
            <span>{t('management:threshold_helper', { count: threshold })}</span>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        icon="ZapOff"
        title={t('management:auto_save')}
        subtitle={t('management:auto_save_hint')}
      >
        <div className="settings-toggles">
          <ToggleCard
            checked={autoSaveCustomDx}
            onChange={(v) => { setAutoSaveCustomDx(v); setDirty(true); }}
            icon="Sparkles"
            title={t('management:auto_save_diagnoses')}
            hint={t('management:auto_save_diagnoses_hint')}
          />
          <ToggleCard
            checked={autoSaveTreatment}
            onChange={(v) => { setAutoSaveTreatment(v); setDirty(true); }}
            icon="PillBottle"
            title={t('management:auto_save_treatments')}
            hint={t('management:auto_save_treatments_hint')}
          />
        </div>
      </SectionCard>

      <div className="settings-save-row">
        {dirty && (
          <span className="tt-dirty-pill">
            <Icon name="AlertCircle" size="xs" />
            {t('management:unsaved_changes')}
          </span>
        )}
        <Button
          variant="primary"
          loading={update.isPending}
          startIcon={<Icon name="Save" size="sm" />}
          onClick={onSave}
          disabled={!dirty}
        >
          {t('common:save')}
        </Button>
      </div>
    </div>
  );
}

function ToggleCard({ checked, onChange, icon, title, hint }) {
  return (
    <label className={`toggle-card ${checked ? 'is-on' : ''}`}>
      <div className="toggle-card-icon"><Icon name={icon} size="md" /></div>
      <div className="toggle-card-body">
        <div className="toggle-card-title">{title}</div>
        <div className="toggle-card-hint">{hint}</div>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="toggle-switch"
      />
    </label>
  );
}
