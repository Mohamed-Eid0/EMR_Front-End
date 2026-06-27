import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '../../../components/shared/Icon';
import Button from '../../../components/Button';
import CategoryCheckboxPicker from '../../../components/shared/CategoryCheckboxPicker';
import {
  useCatalogSymptoms,
  useSymptomCategories,
  useCatalogDiagnoses,
  useDiagnosisCategories,
  useCatalogInvestigations,
} from '../../clinical/hooks';
import './HistoricalFollowUpForm.css';

const todayISO = () => new Date().toISOString().slice(0, 10);

/* HistoricalFollowUpForm — single scrollable form with collapsible sections.
   Each section is optional. Submits all as a nested payload to
   /data-entry/patients/{id}/follow-ups/ */
export default function HistoricalFollowUpForm({ onSubmit, onCancel, submitting }) {
  const { t } = useTranslation(['dataentry', 'clinical', 'treatment', 'common']);
  const [encounterDate, setEncounterDate] = useState(todayISO());
  const [open, setOpen] = useState({ vitals: true, symptoms: false, investigations: false, diagnoses: false, treatment: false, notes: false });

  const [vitals, setVitals] = useState({});
  const [symptoms, setSymptoms] = useState([]);
  const [diagnoses, setDiagnoses] = useState([]);
  const [diagnosisCustoms, setDiagnosisCustoms] = useState([]);
  const [investigations, setInvestigations] = useState([]); // { code, values: {} }
  const [treatment, setTreatment] = useState([]); // { name, dose, frequency, duration, instructions }
  const [doctorNote, setDoctorNote] = useState('');

  const toggle = (k) => setOpen((s) => ({ ...s, [k]: !s[k] }));

  const { data: symptomCats } = useSymptomCategories();
  const { data: symptomItems } = useCatalogSymptoms();
  const { data: diagnosisCats } = useDiagnosisCategories();
  const { data: diagnosisItems } = useCatalogDiagnoses();
  const { data: investigationItems } = useCatalogInvestigations();

  const symptomCategories = useMemo(() => buildGroups(symptomCats, symptomItems), [symptomCats, symptomItems]);
  const diagnosisCategories = useMemo(() => buildGroups(diagnosisCats, diagnosisItems), [diagnosisCats, diagnosisItems]);
  const investigationCatalog = useMemo(() => investigationItems?.results || investigationItems || [], [investigationItems]);

  const addInvestigation = (inv) => {
    if (investigations.find((x) => x.code === inv.code)) return;
    setInvestigations((s) => [...s, { code: inv.code, name_en: inv.name_en, name_ar: inv.name_ar, fields_schema: inv.fields_schema, values: {} }]);
  };
  const removeInvestigation = (code) => setInvestigations((s) => s.filter((x) => x.code !== code));
  const updateInvestigationValue = (code, field, val) => {
    setInvestigations((s) => s.map((x) => x.code === code ? { ...x, values: { ...x.values, [field]: val } } : x));
  };

  const addTreatmentRow = () => setTreatment((s) => [...s, { name: '', dose: '', frequency: '', duration: '', instructions: '' }]);
  const updateTreatmentRow = (i, k, v) => setTreatment((s) => s.map((r, idx) => idx === i ? { ...r, [k]: v } : r));
  const removeTreatmentRow = (i) => setTreatment((s) => s.filter((_, idx) => idx !== i));

  const handleVital = (k, v) => setVitals((s) => ({ ...s, [k]: v }));

  const handleSubmit = (e) => {
    e?.preventDefault?.();
    const payload = { encounter_date: encounterDate };
    if (Object.values(vitals).some((v) => v !== '' && v != null)) {
      const v = {};
      Object.entries(vitals).forEach(([k, val]) => {
        if (val === '' || val == null) return;
        v[k] = k === 'notes' ? val : Number(val);
      });
      payload.vitals = v;
    }
    if (symptoms.length) payload.symptoms = symptoms.map((code) => ({ symptom: code }));
    if (diagnoses.length || diagnosisCustoms.length) {
      payload.diagnoses = [
        ...diagnoses.map((code) => ({ diagnosis: code })),
        ...diagnosisCustoms.map((text) => ({ custom_text: text })),
      ];
    }
    if (investigations.length) {
      payload.investigations = investigations.map((inv) => ({
        investigation: inv.code,
        values: inv.values,
      }));
    }
    const cleanedTreatment = treatment
      .map((r) => ({ ...r, name: (r.name || '').trim() }))
      .filter((r) => r.name);
    if (cleanedTreatment.length) payload.treatment = { items: cleanedTreatment };
    if (doctorNote.trim()) payload.doctor_note = doctorNote.trim();

    onSubmit(payload);
  };

  return (
    <form className="hfu-form" onSubmit={handleSubmit}>
      <div className="hfu-date">
        <label className="hfu-field">
          <span><Icon name="CalendarDays" size="xs" /> {t('dataentry:encounter_date')}</span>
          <input
            type="date"
            value={encounterDate}
            onChange={(e) => setEncounterDate(e.target.value)}
            required
          />
        </label>
        <p className="hfu-date-hint">
          <Icon name="Info" size="xs" />
          {t('dataentry:past_dates_allowed')}
        </p>
      </div>

      <Section icon="HeartPulse" title={t('clinical:tab_vitals')} open={open.vitals} onToggle={() => toggle('vitals')}>
        <div className="hfu-grid">
          <VitalField label={t('clinical:age_years')} suffix="y" value={vitals.age_years} onChange={(v) => handleVital('age_years', v)} />
          <VitalField label={t('clinical:age_months')} suffix="m" value={vitals.age_months} onChange={(v) => handleVital('age_months', v)} />
          <VitalField label={t('clinical:weight_kg')} suffix="kg" step="0.1" value={vitals.weight_kg} onChange={(v) => handleVital('weight_kg', v)} />
          <VitalField label={t('clinical:height_cm')} suffix="cm" step="0.1" value={vitals.height_cm} onChange={(v) => handleVital('height_cm', v)} />
          <VitalField label={t('clinical:head_circumference_cm')} suffix="cm" step="0.1" value={vitals.head_circumference_cm} onChange={(v) => handleVital('head_circumference_cm', v)} />
          <VitalField label={t('clinical:temperature_c')} suffix="°C" step="0.1" value={vitals.temperature_c} onChange={(v) => handleVital('temperature_c', v)} />
        </div>
      </Section>

      <Section icon="Stethoscope" title={t('clinical:tab_symptoms')} badge={symptoms.length} open={open.symptoms} onToggle={() => toggle('symptoms')}>
        <CategoryCheckboxPicker
          categories={symptomCategories}
          value={symptoms}
          onChange={setSymptoms}
          searchPlaceholder={t('clinical:search_symptoms')}
        />
      </Section>

      <Section icon="ClipboardList" title={t('clinical:tab_diagnoses')} badge={diagnoses.length + diagnosisCustoms.length} open={open.diagnoses} onToggle={() => toggle('diagnoses')}>
        <CategoryCheckboxPicker
          categories={diagnosisCategories}
          value={diagnoses}
          onChange={setDiagnoses}
          searchPlaceholder={t('clinical:search_diagnoses')}
          allowCustom
          customItems={diagnosisCustoms}
          onAddCustom={(text) => setDiagnosisCustoms((c) => [...c, text])}
          onRemoveCustom={(text) => setDiagnosisCustoms((c) => c.filter((x) => x !== text))}
        />
      </Section>

      <Section icon="FlaskConical" title={t('clinical:tab_investigations')} badge={investigations.length} open={open.investigations} onToggle={() => toggle('investigations')}>
        <InvestigationsBuilder
          catalog={investigationCatalog}
          rows={investigations}
          onAdd={addInvestigation}
          onRemove={removeInvestigation}
          onValueChange={updateInvestigationValue}
        />
      </Section>

      <Section icon="Pill" title={t('clinical:tab_treatment', { defaultValue: t('treatment:tab_label') })} badge={treatment.length} open={open.treatment} onToggle={() => toggle('treatment')}>
        <TreatmentBuilder
          rows={treatment}
          onAdd={addTreatmentRow}
          onUpdate={updateTreatmentRow}
          onRemove={removeTreatmentRow}
        />
      </Section>

      <Section icon="StickyNote" title={t('clinical:doctor_notes')} open={open.notes} onToggle={() => toggle('notes')}>
        <label className="hfu-field">
          <span>{t('clinical:doctor_note_placeholder')}</span>
          <textarea
            rows={3}
            value={doctorNote}
            onChange={(e) => setDoctorNote(e.target.value)}
          />
        </label>
      </Section>

      <div className="hfu-actions">
        <Button type="button" variant="ghost" onClick={onCancel}>{t('common:cancel')}</Button>
        <Button
          type="submit"
          variant="primary"
          loading={submitting}
          startIcon={<Icon name="Save" size="sm" />}
        >
          {t('dataentry:save_follow_up')}
        </Button>
      </div>
    </form>
  );
}

function Section({ icon, title, badge, open, onToggle, children }) {
  return (
    <div className={`hfu-section ${open ? 'is-open' : ''}`}>
      <button type="button" className="hfu-section-head" onClick={onToggle} aria-expanded={open}>
        <span className="hfu-section-icon"><Icon name={icon} size="sm" /></span>
        <span className="hfu-section-title">{title}</span>
        {badge != null && badge > 0 && (
          <span className="hfu-section-badge">{badge}</span>
        )}
        <Icon name={open ? 'ChevronUp' : 'ChevronDown'} size="sm" className="hfu-section-caret" />
      </button>
      {open && <div className="hfu-section-body">{children}</div>}
    </div>
  );
}

function VitalField({ label, suffix, step, value, onChange }) {
  return (
    <label className="hfu-field">
      <span>{label}</span>
      <div className="hfu-vital-input">
        <input
          type="number"
          step={step || '1'}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
        {suffix && <span className="hfu-vital-suffix">{suffix}</span>}
      </div>
    </label>
  );
}

function InvestigationsBuilder({ catalog, rows, onAdd, onRemove, onValueChange }) {
  const { t, i18n } = useTranslation(['dataentry', 'clinical', 'common']);
  const lang = i18n.language;
  const [search, setSearch] = useState('');
  const label = (it) => lang === 'ar' ? (it.name_ar || it.name_en) : (it.name_en || it.name_ar);
  const filtered = (catalog || [])
    .filter((it) => !rows.find((r) => r.code === it.code))
    .filter((it) => !search || label(it).toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="hfu-inv">
      {rows.length > 0 && (
        <ul className="hfu-inv-rows">
          {rows.map((r) => (
            <li key={r.code} className="hfu-inv-row">
              <div className="hfu-inv-row-head">
                <Icon name="FlaskConical" size="sm" />
                <span>{label(r)}</span>
                <button type="button" onClick={() => onRemove(r.code)} aria-label={t('common:remove')}>
                  <Icon name="X" size="xs" />
                </button>
              </div>
              {(r.fields_schema || []).length > 0 && (
                <div className="hfu-inv-fields">
                  {r.fields_schema.map((f) => (
                    <label key={f.name} className="hfu-field">
                      <span>
                        {lang === 'ar' ? (f.label_ar || f.label_en) : (f.label_en || f.label_ar)}
                        {f.unit && <span className="hfu-vital-suffix">({f.unit})</span>}
                      </span>
                      <input
                        type={f.type === 'number' ? 'number' : 'text'}
                        step="any"
                        value={r.values[f.name] ?? ''}
                        onChange={(e) => onValueChange(r.code, f.name, e.target.value)}
                      />
                    </label>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="hfu-inv-picker">
        <div className="hfu-inv-search">
          <Icon name="Search" size="sm" />
          <input
            type="search"
            placeholder={t('clinical:search_investigations')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {filtered.length > 0 && (
          <ul className="hfu-inv-suggest">
            {filtered.slice(0, 12).map((it) => (
              <li key={it.code}>
                <button type="button" onClick={() => { onAdd(it); setSearch(''); }}>
                  <Icon name="Plus" size="xs" />
                  <span>{label(it)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function TreatmentBuilder({ rows, onAdd, onUpdate, onRemove }) {
  const { t } = useTranslation(['treatment', 'common']);
  return (
    <div className="hfu-trx">
      {rows.length === 0 ? (
        <p className="hfu-empty">{t('treatment:no_items_yet')}</p>
      ) : (
        <ul className="hfu-trx-rows">
          {rows.map((r, i) => (
            <li key={i} className="hfu-trx-row">
              <input
                placeholder={t('treatment:item_name_placeholder')}
                value={r.name}
                onChange={(e) => onUpdate(i, 'name', e.target.value)}
                className="hfu-trx-name"
              />
              <input placeholder={t('treatment:dose')} value={r.dose} onChange={(e) => onUpdate(i, 'dose', e.target.value)} />
              <input placeholder={t('treatment:frequency')} value={r.frequency} onChange={(e) => onUpdate(i, 'frequency', e.target.value)} />
              <input placeholder={t('treatment:duration')} value={r.duration} onChange={(e) => onUpdate(i, 'duration', e.target.value)} />
              <input placeholder={t('treatment:instructions')} value={r.instructions} onChange={(e) => onUpdate(i, 'instructions', e.target.value)} />
              <button type="button" onClick={() => onRemove(i)} aria-label={t('common:remove')} className="hfu-trx-remove">
                <Icon name="Trash2" size="sm" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Button
        type="button"
        variant="secondary"
        size="sm"
        startIcon={<Icon name="Plus" size="sm" />}
        onClick={onAdd}
      >
        {t('treatment:add_blank_item')}
      </Button>
    </div>
  );
}

function buildGroups(catRes, itemRes) {
  const cats = catRes?.results || catRes || [];
  const items = itemRes?.results || itemRes || [];
  const byCat = {};
  cats.forEach((c) => { byCat[c.code] = { code: c.code, name_en: c.name_en, name_ar: c.name_ar, items: [] }; });
  byCat.__uncategorized = { code: '__uncat', name_en: 'Other', name_ar: 'أخرى', items: [] };
  items.forEach((it) => {
    const c = typeof it.category === 'object' ? it.category?.code : it.category;
    if (c && byCat[c]) byCat[c].items.push(it);
    else byCat.__uncategorized.items.push(it);
  });
  return Object.values(byCat).filter((c) => c.items.length > 0);
}
