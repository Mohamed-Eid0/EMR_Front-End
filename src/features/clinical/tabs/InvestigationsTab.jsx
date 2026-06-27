import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '../../../components/shared/Icon';
import Button from '../../../components/Button';
import Timeline from '../../../components/shared/Timeline';
import FlagBadge from '../../../components/shared/FlagBadge';
import SectionCard from '../components/SectionCard';
import {
  useCatalogInvestigations,
  useUpsertInvestigation,
  useRemoveInvestigation,
  usePatientTimeline,
} from '../hooks';
import { useToast } from '../../../context/useToast';
import { formatDate } from '../../../utils/formatters';
import './InvestigationsTab.css';

export default function InvestigationsTab({ followUp, canEdit }) {
  const { t, i18n } = useTranslation(['clinical', 'common']);
  const { showToast } = useToast();
  const lang = i18n.language;

  const { data: catRes } = useCatalogInvestigations();
  const upsert = useUpsertInvestigation();
  const remove = useRemoveInvestigation();

  const catalog = useMemo(() => catRes?.results || catRes || [], [catRes]);
  const currentRows = followUp?.investigations || [];

  const [picked, setPicked] = useState(null); // an Investigation catalog item
  const [values, setValues] = useState({});
  const [performedDate, setPerformedDate] = useState('');

  const onPick = (inv) => {
    setPicked(inv);
    setValues({});
    setPerformedDate('');
  };

  const onSubmit = async () => {
    if (!picked) return;
    const v = {};
    Object.entries(values).forEach(([k, val]) => {
      if (val === '' || val == null) return;
      v[k] = val;
    });
    const payload = {
      investigation: picked.code,
      values: v,
      ...(performedDate ? { performed_date: performedDate } : {}),
    };
    try {
      await upsert.mutateAsync({ followUpId: followUp.id, ...payload });
      showToast(t('common:saved'), 'success');
      setPicked(null);
      setValues({});
      setPerformedDate('');
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  const onRemove = async (row) => {
    try {
      await remove.mutateAsync({ followUpId: followUp.id, id: row.id });
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  const { data: history } = usePatientTimeline(followUp?.patient?.id, 'investigations');
  const historyRaw = Array.isArray(history) ? history : (history?.items || history?.results || []);
  const historyItems = historyRaw.map((row) => ({
    id: row.id || row.encounter_date,
    date: formatDate(row.encounter_date, lang),
    title: t('clinical:investigations'),
    icon: 'FlaskConical',
    children: (
      <ul className="inv-results">
        {(row.investigations || []).map((res) => (
          <li key={res.id || res.investigation?.code} className="inv-result-row">
            <span className="inv-name">
              {lang === 'ar'
                ? (res.investigation?.name_ar || res.investigation?.name_en)
                : (res.investigation?.name_en || res.investigation?.name_ar)}
            </span>
            <div className="inv-values">
              {Object.entries(res.values_evaluated || res.values || {}).map(([k, v]) => (
                <FlagBadge
                  key={k}
                  value={typeof v === 'object' ? v.value : v}
                  unit={typeof v === 'object' ? v.unit : ''}
                  min={typeof v === 'object' ? v.min : null}
                  max={typeof v === 'object' ? v.max : null}
                  flag={typeof v === 'object' ? v.flag : null}
                />
              ))}
            </div>
          </li>
        ))}
        {(!row.investigations || row.investigations.length === 0) && (
          <span className="text-muted">—</span>
        )}
      </ul>
    ),
  }));

  return (
    <div className="inv-tab">
      <SectionCard
        icon="FlaskConical"
        title={t('clinical:current_investigations')}
        subtitle={t('clinical:current_investigations_hint')}
        tone="brand"
      >
        {currentRows.length === 0 ? (
          <p className="text-muted text-sm">{t('clinical:none_recorded')}</p>
        ) : (
          <ul className="inv-list">
            {currentRows.map((row) => (
              <li key={row.id} className="inv-card">
                <div className="inv-card-head">
                  <div className="inv-card-name">
                    {lang === 'ar'
                      ? (row.investigation?.name_ar || row.investigation?.name_en)
                      : (row.investigation?.name_en || row.investigation?.name_ar)}
                  </div>
                  {row.performed_date && (
                    <span className="inv-card-date">
                      <Icon name="Calendar" size="xs" />
                      {formatDate(row.performed_date, lang)}
                    </span>
                  )}
                  {canEdit && (
                    <button
                      type="button"
                      className="inv-card-remove"
                      onClick={() => onRemove(row)}
                      aria-label={t('common:remove')}
                    >
                      <Icon name="Trash2" size="xs" />
                    </button>
                  )}
                </div>
                <div className="inv-values">
                  {Object.entries(row.values_evaluated || row.values || {}).map(([k, v]) => {
                    const isObj = typeof v === 'object' && v !== null;
                    const fieldLabel = labelFromSchema(row.investigation?.fields_schema, k, lang) || k;
                    return (
                      <div key={k} className="inv-value-cell">
                        <span className="inv-value-label">{fieldLabel}</span>
                        <FlagBadge
                          value={isObj ? v.value : v}
                          unit={isObj ? v.unit : ''}
                          min={isObj ? v.min : null}
                          max={isObj ? v.max : null}
                          flag={isObj ? v.flag : null}
                        />
                      </div>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {canEdit && (
        <SectionCard
          icon="Plus"
          title={t('clinical:add_investigation')}
          subtitle={t('clinical:add_investigation_hint')}
        >
          {!picked ? (
            <InvestigationPicker catalog={catalog} onPick={onPick} />
          ) : (
            <InvestigationForm
              catalogItem={picked}
              values={values}
              onChange={setValues}
              performedDate={performedDate}
              setPerformedDate={setPerformedDate}
              onCancel={() => setPicked(null)}
              onSubmit={onSubmit}
              submitting={upsert.isPending}
            />
          )}
        </SectionCard>
      )}

      <SectionCard
        icon="History"
        title={t('clinical:investigations_history')}
        subtitle={t('clinical:history_chronological_hint')}
      >
        <Timeline items={historyItems} emptyText={t('clinical:no_history')} icon="FlaskConical" />
      </SectionCard>
    </div>
  );
}

function InvestigationPicker({ catalog, onPick }) {
  const { t, i18n } = useTranslation(['clinical', 'common']);
  const [q, setQ] = useState('');
  const lang = i18n.language;
  const label = (it) => lang === 'ar' ? (it.name_ar || it.name_en) : (it.name_en || it.name_ar);
  const filtered = q
    ? catalog.filter((it) => label(it).toLowerCase().includes(q.toLowerCase()))
    : catalog;

  return (
    <div className="inv-picker">
      <div className="inv-picker-search">
        <Icon name="Search" size="sm" className="inv-picker-icon" />
        <input
          type="search"
          placeholder={t('clinical:search_investigations')}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      {filtered.length === 0 ? (
        <p className="text-muted text-sm">{t('common:no_results')}</p>
      ) : (
        <ul className="inv-picker-list">
          {filtered.slice(0, 50).map((it) => (
            <li key={it.code}>
              <button type="button" onClick={() => onPick(it)}>
                <Icon name="FlaskConical" size="sm" />
                <span>{label(it)}</span>
                <Icon name="ChevronRight" size="xs" className="icon-directional" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function InvestigationForm({
  catalogItem,
  values,
  onChange,
  performedDate,
  setPerformedDate,
  onCancel,
  onSubmit,
  submitting,
}) {
  const { t, i18n } = useTranslation(['clinical', 'common']);
  const lang = i18n.language;
  const schema = catalogItem?.fields_schema || [];

  const setField = (name, v) => onChange({ ...values, [name]: v });

  return (
    <div className="inv-form">
      <div className="inv-form-head">
        <div className="inv-form-title">
          <Icon name="FlaskConical" size="sm" />
          <span>{lang === 'ar' ? (catalogItem.name_ar || catalogItem.name_en) : (catalogItem.name_en || catalogItem.name_ar)}</span>
        </div>
        <button type="button" className="inv-form-back" onClick={onCancel}>
          <Icon name="ArrowLeft" size="xs" className="icon-directional" />
          {t('common:back')}
        </button>
      </div>

      <div className="inv-form-grid">
        {schema.map((field) => (
          <label key={field.name} className="form-field">
            <span>
              {lang === 'ar' ? (field.label_ar || field.label_en) : (field.label_en || field.label_ar)}
              {field.unit && <span className="inv-form-unit"> ({field.unit})</span>}
            </span>
            {field.type === 'number' ? (
              <input
                type="number"
                step="any"
                placeholder={field.placeholder || ''}
                value={values[field.name] ?? ''}
                onChange={(e) => setField(field.name, e.target.value)}
              />
            ) : (
              <input
                type="text"
                placeholder={field.placeholder || ''}
                value={values[field.name] ?? ''}
                onChange={(e) => setField(field.name, e.target.value)}
              />
            )}
          </label>
        ))}
        <label className="form-field">
          <span>{t('clinical:performed_date')}</span>
          <input
            type="date"
            value={performedDate}
            onChange={(e) => setPerformedDate(e.target.value)}
          />
        </label>
      </div>

      <div className="inv-form-actions">
        <Button variant="ghost" onClick={onCancel}>{t('common:cancel')}</Button>
        <Button
          variant="primary"
          loading={submitting}
          startIcon={<Icon name="Save" size="sm" />}
          onClick={onSubmit}
        >
          {t('common:save')}
        </Button>
      </div>
    </div>
  );
}

function labelFromSchema(schema, fieldName, lang) {
  const def = (schema || []).find((s) => s.name === fieldName);
  if (!def) return null;
  return lang === 'ar' ? (def.label_ar || def.label_en) : (def.label_en || def.label_ar);
}
