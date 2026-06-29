import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useQueries } from '@tanstack/react-query';
import Tabs from '../../../components/shared/Tabs';
import Icon from '../../../components/shared/Icon';
import Timeline from '../../../components/shared/Timeline';
import GrowthChart from '../../../components/shared/GrowthChart';
import FlagBadge from '../../../components/shared/FlagBadge';
import StatusBadge from '../../../components/shared/StatusBadge';
import SectionCard from '../../clinical/components/SectionCard';
import TreatmentHistory from '../../treatment/components/TreatmentHistory';
import { usePatientTimeline, usePatientFollowUps } from '../../clinical/hooks';
import { followUpsApi } from '../../../api/clinical.api';
import { useAuth } from '../../auth/useAuth';
import { formatDate } from '../../../utils/formatters';
import AttachmentActions from '../../../components/shared/AttachmentActions';
import './PatientHistoryTabs.css';

/* PatientHistoryTabs — read-only clinical history across all visits.
   Rendered on the patient detail page for doctor / admin / assistant. */
export default function PatientHistoryTabs({ patient }) {
  const { t } = useTranslation(['clinical', 'patients', 'treatment', 'common']);
  const { isDoctor, isAdmin } = useAuth();
  const patientId = patient?.id;

  const showTreatment = isDoctor || isAdmin;

  const tabs = [
    { key: 'visits',         label: t('patients:tab_visits'),         icon: 'CalendarDays', badge: patient?.total_visits || null },
    { key: 'vitals',         label: t('clinical:tab_vitals'),         icon: 'Activity' },
    { key: 'symptoms',       label: t('clinical:tab_symptoms'),       icon: 'Stethoscope' },
    { key: 'diagnoses',      label: t('clinical:tab_diagnoses'),      icon: 'ClipboardList' },
    { key: 'investigations', label: t('clinical:tab_investigations'), icon: 'FlaskConical' },
    { key: 'treatments',     label: t('treatment:tab_label'),         icon: 'Pill', hidden: !showTreatment },
    { key: 'notes',          label: t('clinical:tab_notes'),          icon: 'MessageSquare' },
    { key: 'attachments',    label: t('clinical:tab_attachments'),    icon: 'Paperclip' },
  ];

  return (
    <div className="ph-tabs">
      <Tabs tabs={tabs} defaultKey="visits">
        {(active) => {
          switch (active) {
            case 'visits':         return <VisitsPanel patientId={patientId} />;
            case 'vitals':         return <VitalsPanel patientId={patientId} />;
            case 'symptoms':       return <SymptomsPanel patientId={patientId} />;
            case 'diagnoses':      return <DiagnosesPanel patientId={patientId} />;
            case 'investigations': return <InvestigationsPanel patientId={patientId} />;
            case 'treatments':     return showTreatment ? <TreatmentsPanel patientId={patientId} /> : null;
            case 'notes':          return <NotesPanel patientId={patientId} />;
            case 'attachments':    return <AttachmentsPanel patientId={patientId} />;
            default: return null;
          }
        }}
      </Tabs>
    </div>
  );
}

/* ── Visits ────────────────────────────────────────────────────────── */
function VisitsPanel({ patientId }) {
  const { t, i18n } = useTranslation(['patients', 'clinical', 'enums', 'common']);
  const navigate = useNavigate();
  const { role, isAssistant } = useAuth();
  const { data, isLoading } = usePatientFollowUps(patientId);
  const lang = i18n.language;

  const rows = useMemo(() => {
    const raw = data?.results || data || [];
    return [...raw].sort((a, b) => (b.encounter_date || '').localeCompare(a.encounter_date || ''));
  }, [data]);

  const openVisit = (fu) => {
    const path = isAssistant ? '/assistant' : '/doctor';
    navigate(`${path}/follow-ups/${fu.id}`);
  };

  if (isLoading) return <div className="ph-loading">{t('common:loading')}</div>;
  if (!rows.length) {
    return (
      <SectionCard icon="CalendarOff" title={t('patients:no_visits_yet')} subtitle={t('patients:no_visits_hint')} />
    );
  }

  return (
    <SectionCard
      icon="History"
      title={t('patients:visits_history')}
      subtitle={t('patients:visits_history_hint', { count: rows.length })}
    >
      <ul className="ph-visits">
        {rows.map((fu) => (
          <li key={fu.id} className="ph-visit-card" onClick={() => openVisit(fu)}>
            <div className="ph-visit-marker" aria-hidden>
              <Icon name="Calendar" size="sm" />
            </div>
            <div className="ph-visit-body">
              <div className="ph-visit-head">
                <time>{formatDate(fu.encounter_date, lang)}</time>
                {fu.status && <StatusBadge namespace="follow_up_status" code={fu.status} />}
                {fu.is_guest && (
                  <span className="guest-pill">
                    <Icon name="Plane" size="xs" />
                    {fu.home_branch
                      ? (lang === 'ar' ? (fu.home_branch.name_ar || fu.home_branch.name_en) : (fu.home_branch.name_en || fu.home_branch.name_ar))
                      : 'Guest'}
                  </span>
                )}
              </div>
              <div className="ph-visit-counts">
                <Count icon="Stethoscope" label={t('clinical:tab_symptoms')} value={fu.symptom_count ?? fu.symptoms?.length ?? 0} />
                <Count icon="ClipboardList" label={t('clinical:tab_diagnoses')} value={fu.diagnosis_count ?? fu.diagnoses?.length ?? 0} />
                <Count icon="FlaskConical" label={t('clinical:tab_investigations')} value={fu.investigation_count ?? fu.investigations?.length ?? 0} />
              </div>
            </div>
            {(role === 'doctor' || role === 'admin' || role === 'assistant') && (
              <Icon name="ChevronRight" size="sm" className="icon-directional ph-visit-arrow" />
            )}
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

function Count({ icon, label, value }) {
  return (
    <span className="ph-count" title={label}>
      <Icon name={icon} size="xs" />
      <span className="tabular-nums">{value}</span>
    </span>
  );
}

/* ── Vitals ─────────────────────────────────────────────────────────── */
function VitalsPanel({ patientId }) {
  const { t, i18n } = useTranslation(['clinical', 'common']);
  const lang = i18n.language;
  const { data, isLoading } = usePatientTimeline(patientId, 'vitals');

  const rows = useMemo(() => {
    const raw = Array.isArray(data) ? data : (data?.items || data?.results || []);
    return raw.filter((r) => r && (r.vitals || r.weight_kg != null));
  }, [data]);

  const seriesFor = (key) => rows.map((r) => ({ x: r.encounter_date, y: (r.vitals || r)?.[key] }));

  if (isLoading) return <div className="ph-loading">{t('common:loading')}</div>;

  return (
    <div className="ph-panel">
      <SectionCard
        icon="TrendingUp"
        title={t('clinical:growth_charts')}
        subtitle={t('clinical:growth_charts_hint')}
        tone="brand"
      >
        {rows.length === 0 ? (
          <EmptyHint icon="HeartPulse" text={t('clinical:no_history')} />
        ) : (
          <div className="ph-growth-grid">
            <GrowthChart points={seriesFor('weight_kg')} label={t('clinical:weight_kg')} unit="kg" icon="Scale" />
            <GrowthChart points={seriesFor('height_cm')} label={t('clinical:height_cm')} unit="cm" icon="Ruler" />
            <GrowthChart points={seriesFor('head_circumference_cm')} label={t('clinical:head_circumference_cm')} unit="cm" icon="CircleDot" />
          </div>
        )}
      </SectionCard>

      <SectionCard
        icon="History"
        title={t('clinical:vitals_history')}
        subtitle={t('clinical:history_chronological_hint')}
      >
        <Timeline
          items={rows.map((row) => ({
            id: row.follow_up_id || row.id || row.encounter_date,
            date: formatDate(row.encounter_date, lang),
            title: t('clinical:vitals_snapshot'),
            icon: 'HeartPulse',
            tone: 'brand',
            children: <VitalSummary v={row.vitals || row} />,
          }))}
          emptyText={t('clinical:no_history')}
          icon="HeartPulse"
        />
      </SectionCard>
    </div>
  );
}

function VitalSummary({ v }) {
  const { t } = useTranslation('clinical');
  if (!v) return null;
  const cells = [
    ['weight_kg', t('weight_kg'), 'kg', 'Scale'],
    ['height_cm', t('height_cm'), 'cm', 'Ruler'],
    ['head_circumference_cm', t('head_circumference_cm'), 'cm', 'CircleDot'],
    ['temperature_c', t('temperature_c'), '°C', 'Thermometer'],
  ];
  return (
    <div className="ph-vital-summary">
      {cells.map(([k, label, suffix, icon]) => (
        <div key={k} className="ph-vital-pill">
          <Icon name={icon} size="xs" />
          <span className="ph-vital-label">{label}</span>
          <span className="ph-vital-value">
            {v[k] != null ? <><bdi>{v[k]}</bdi> <span className="ph-vital-suffix">{suffix}</span></> : '—'}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ── Symptoms ───────────────────────────────────────────────────────── */
function SymptomsPanel({ patientId }) {
  const { t, i18n } = useTranslation(['clinical', 'common']);
  const lang = i18n.language;
  const { data, isLoading } = usePatientTimeline(patientId, 'symptoms');

  const items = useMemo(() => {
    const raw = Array.isArray(data) ? data : (data?.items || data?.results || []);
    return raw.map((row) => ({
      id: row.follow_up_id || row.id || row.encounter_date,
      date: formatDate(row.encounter_date, lang),
      title: t('clinical:symptoms'),
      icon: 'Activity',
      tone: 'brand',
      children: (
        <ul className="chips-row">
          {(row.symptoms || []).map((s, i) => (
            <li key={(s.symptom?.code || s.code || i) + '-' + i} className="chip-item">
              {labelFor(s.symptom || s, lang)}
            </li>
          ))}
          {(!row.symptoms || row.symptoms.length === 0) && <span className="text-muted">—</span>}
        </ul>
      ),
    }));
  }, [data, lang, t]);

  if (isLoading) return <div className="ph-loading">{t('common:loading')}</div>;

  return (
    <SectionCard
      icon="Stethoscope"
      title={t('clinical:symptoms_history')}
      subtitle={t('clinical:history_chronological_hint')}
    >
      <Timeline items={items} emptyText={t('clinical:no_history')} icon="Activity" />
    </SectionCard>
  );
}

/* ── Diagnoses ──────────────────────────────────────────────────────── */
function DiagnosesPanel({ patientId }) {
  const { t, i18n } = useTranslation(['clinical', 'common']);
  const lang = i18n.language;
  const { data, isLoading } = usePatientTimeline(patientId, 'diagnoses');

  const items = useMemo(() => {
    const raw = Array.isArray(data) ? data : (data?.items || data?.results || []);
    return raw.map((row) => ({
      id: row.follow_up_id || row.id || row.encounter_date,
      date: formatDate(row.encounter_date, lang),
      title: t('clinical:diagnoses'),
      icon: 'ClipboardList',
      tone: row.diagnosis_locked ? 'info' : 'brand',
      meta: row.diagnosis_locked && (
        <span className="ph-lock-pill"><Icon name="Lock" size="xs" /> {t('clinical:locked_label', { defaultValue: 'Locked' })}</span>
      ),
      children: (
        <ul className="chips-row">
          {(row.diagnoses || []).map((d, i) => (
            <li key={(d.diagnosis?.code || d.code || d.custom_text || i) + '-' + i} className="chip-item">
              {d.custom_text ? (
                <span><Icon name="Sparkles" size="xs" /> {d.custom_text}</span>
              ) : (
                labelFor(d.diagnosis || d, lang)
              )}
            </li>
          ))}
          {(!row.diagnoses || row.diagnoses.length === 0) && <span className="text-muted">—</span>}
        </ul>
      ),
    }));
  }, [data, lang, t]);

  if (isLoading) return <div className="ph-loading">{t('common:loading')}</div>;

  return (
    <SectionCard
      icon="ClipboardList"
      title={t('clinical:diagnoses_history')}
      subtitle={t('clinical:history_chronological_hint')}
    >
      <Timeline items={items} emptyText={t('clinical:no_history')} icon="ClipboardList" />
    </SectionCard>
  );
}

/* ── Investigations ─────────────────────────────────────────────────── */
function InvestigationsPanel({ patientId }) {
  const { t, i18n } = useTranslation(['clinical', 'common']);
  const lang = i18n.language;
  const { data, isLoading } = usePatientTimeline(patientId, 'investigations');

  const items = useMemo(() => {
    const raw = Array.isArray(data) ? data : (data?.items || data?.results || []);
    return raw.map((row) => ({
      id: row.follow_up_id || row.id || row.encounter_date,
      date: formatDate(row.encounter_date, lang),
      title: t('clinical:investigations'),
      icon: 'FlaskConical',
      tone: 'brand',
      children: (
        <ul className="ph-inv-list">
          {(row.investigations || []).map((res) => {
            const schema = res.investigation?.fields_schema || [];
            return (
              <li key={res.id || res.investigation?.code} className="ph-inv-row">
                <div className="ph-inv-name">
                  {labelFor(res.investigation, lang)}
                  {res.performed_date && (
                    <span className="ph-inv-date">
                      <Icon name="Calendar" size="xs" /> {formatDate(res.performed_date, lang)}
                    </span>
                  )}
                </div>
                <div className="ph-inv-values">
                  {Object.entries(res.values_evaluated || res.values || {}).map(([k, v]) => {
                    const isObj = typeof v === 'object' && v !== null;
                    const fieldLabel = labelFromSchema(schema, k, lang) || k;
                    return (
                      <div key={k} className="ph-inv-value-cell">
                        <span className="ph-inv-field-label">{fieldLabel}</span>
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
            );
          })}
          {(!row.investigations || row.investigations.length === 0) && (
            <span className="text-muted">—</span>
          )}
        </ul>
      ),
    }));
  }, [data, lang, t]);

  if (isLoading) return <div className="ph-loading">{t('common:loading')}</div>;

  return (
    <SectionCard
      icon="FlaskConical"
      title={t('clinical:investigations_history')}
      subtitle={t('clinical:history_chronological_hint')}
    >
      <Timeline items={items} emptyText={t('clinical:no_history')} icon="FlaskConical" />
    </SectionCard>
  );
}

/* ── Treatments ─────────────────────────────────────────────────────── */
function TreatmentsPanel({ patientId }) {
  const { t } = useTranslation(['treatment']);
  return (
    <SectionCard
      icon="History"
      title={t('treatment:history_title')}
      subtitle={t('treatment:history_hint')}
    >
      <TreatmentHistory patientId={patientId} />
    </SectionCard>
  );
}

/* ── Notes (aggregated across all visits) ──────────────────────────── */
function useFollowUpDetails(patientId) {
  const { data: list } = usePatientFollowUps(patientId);
  const followUps = useMemo(
    () => (list?.results || list || []).map((fu) => ({ id: fu.id, encounter_date: fu.encounter_date })),
    [list],
  );
  const queries = useQueries({
    queries: followUps.map((fu) => ({
      queryKey: ['follow-up', fu.id],
      queryFn: () => followUpsApi.get(fu.id),
      staleTime: 60_000,
    })),
  });
  const loaded = queries.map((q, i) => q.data && { ...q.data, encounter_date: followUps[i].encounter_date }).filter(Boolean);
  const loading = queries.some((q) => q.isLoading);
  return { followUps: loaded, loading };
}

function NotesPanel({ patientId }) {
  const { t, i18n } = useTranslation(['clinical', 'common']);
  const lang = i18n.language;
  const { role } = useAuth();
  const { followUps, loading } = useFollowUpDetails(patientId);
  const isDoctor = role === 'doctor' || role === 'admin';

  if (loading && followUps.length === 0) return <div className="ph-loading">{t('common:loading')}</div>;

  // Flatten notes across visits, keeping the source visit date.
  const rows = followUps
    .flatMap((fu) => {
      const notes = [];
      (fu.assistant_notes || []).forEach((n) => notes.push({ ...n, _kind: 'assistant', _date: fu.encounter_date, _fuId: fu.id }));
      if (isDoctor) {
        (fu.doctor_notes || []).forEach((n) => notes.push({ ...n, _kind: 'doctor', _date: fu.encounter_date, _fuId: fu.id }));
      }
      return notes;
    })
    .sort((a, b) => (b._date || '').localeCompare(a._date || ''));

  if (rows.length === 0) {
    return (
      <SectionCard icon="MessageSquare" title={t('clinical:tab_notes')}>
        <EmptyHint icon="MessageSquare" text={t('clinical:none_recorded')} />
      </SectionCard>
    );
  }

  return (
    <SectionCard
      icon="MessageSquare"
      title={t('clinical:tab_notes')}
      subtitle={t('clinical:history_chronological_hint')}
      tone="brand"
    >
      <ul className="ph-notes-list">
        {rows.map((n) => (
          <li key={`${n._kind}-${n.id}`} className={`ph-note ph-note-${n._kind}`}>
            <div className="ph-note-head">
              <Icon name={n._kind === 'doctor' ? 'Stethoscope' : 'User'} size="xs" />
              <span className="ph-note-kind">
                {n._kind === 'doctor' ? t('clinical:doctor') : t('clinical:assistant')}
              </span>
              <time>{formatDate(n._date, lang)}</time>
              {n.author?.full_name && <span className="ph-note-author">· {n.author.full_name}</span>}
            </div>
            <p className="ph-note-body">{n.text}</p>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

/* ── Files (aggregated across all visits) ──────────────────────────── */
function AttachmentsPanel({ patientId }) {
  const { t, i18n } = useTranslation(['clinical', 'common']);
  const lang = i18n.language;
  const { followUps, loading } = useFollowUpDetails(patientId);

  if (loading && followUps.length === 0) return <div className="ph-loading">{t('common:loading')}</div>;

  const files = followUps
    .flatMap((fu) => (fu.attachments || []).map((a) => ({ ...a, _date: fu.encounter_date, _fuId: fu.id })))
    .sort((a, b) => (b._date || '').localeCompare(a._date || ''));

  if (files.length === 0) {
    return (
      <SectionCard icon="Paperclip" title={t('clinical:tab_attachments')}>
        <EmptyHint icon="FolderOpen" text={t('clinical:no_attachments')} />
      </SectionCard>
    );
  }

  return (
    <SectionCard
      icon="Paperclip"
      title={t('clinical:tab_attachments')}
      subtitle={t('clinical:attachments_hint')}
    >
      <ul className="ph-files-grid">
        {files.map((f) => (
          <li key={f.id} className="ph-file-tile">
            <div className="ph-file-icon">
              <Icon name={f.is_image || f.mime_type?.startsWith('image/') ? 'Image' : 'FileText'} size="xl" />
            </div>
            <div className="ph-file-body">
              <div className="ph-file-name" title={f.original_filename || f.file_name || f.name}>
                {f.original_filename || f.file_name || f.name || '—'}
              </div>
              {f.description && <div className="ph-file-desc">{f.description}</div>}
              <div className="ph-file-meta">
                <span><Icon name="CalendarDays" size="xs" /> {formatDate(f._date, lang)}</span>
                {(f.file_size ?? f.size_bytes) != null && (
                  <span>{formatSize(f.file_size ?? f.size_bytes)}</span>
                )}
              </div>
              <div className="ph-file-actions">
                <AttachmentActions followUpId={f._fuId} attachment={f} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function EmptyHint({ icon, text }) {
  return (
    <div className="ph-empty">
      <Icon name={icon} size="lg" />
      <p>{text}</p>
    </div>
  );
}

function labelFor(obj, lang) {
  if (!obj) return '';
  return lang === 'ar'
    ? (obj.name_ar || obj.name_en || obj.code || '')
    : (obj.name_en || obj.name_ar || obj.code || '');
}

function labelFromSchema(schema, fieldName, lang) {
  const def = (schema || []).find((s) => s.name === fieldName);
  if (!def) return null;
  return lang === 'ar' ? (def.label_ar || def.label_en) : (def.label_en || def.label_ar);
}
