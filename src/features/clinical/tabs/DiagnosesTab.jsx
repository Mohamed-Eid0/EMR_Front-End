import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '../../../components/shared/Icon';
import Button from '../../../components/Button';
import Timeline from '../../../components/shared/Timeline';
import CategoryCheckboxPicker from '../../../components/shared/CategoryCheckboxPicker';
import SectionCard from '../components/SectionCard';
import {
  useCatalogDiagnoses,
  useDiagnosisCategories,
  useAddDiagnoses,
  useRemoveDiagnosis,
  useAddAssistantNote,
  usePatientTimeline,
} from '../hooks';
import { useToast } from '../../../context/useToast';
import { formatDate } from '../../../utils/formatters';
import './ChecklistTab.css';

/* DiagnosesTab — multi-select with custom entry, lock-aware (assistant disabled when locked). */
export default function DiagnosesTab({ followUp, canEdit, role }) {
  const { t, i18n } = useTranslation(['clinical', 'common']);
  const { showToast } = useToast();
  const lang = i18n.language;

  const isAssistant = role === 'assistant';
  const locked = !!followUp?.diagnosis_locked;
  const lockedForRole = locked && isAssistant;
  const allowCustom = !lockedForRole;

  const { data: catRes } = useDiagnosisCategories();
  const { data: itemRes } = useCatalogDiagnoses();
  const add = useAddDiagnoses();
  const remove = useRemoveDiagnosis();
  const addNote = useAddAssistantNote();

  const categories = useMemo(() => buildGrouping(catRes, itemRes), [catRes, itemRes]);

  const currentRows = followUp?.diagnoses || [];
  const existingCodes = currentRows
    .map((d) => d.diagnosis?.code || d.diagnosis)
    .filter(Boolean);

  const [selected, setSelected] = useState([]);
  const [customs, setCustoms] = useState([]);
  const [noteText, setNoteText] = useState('');

  const onSubmit = async () => {
    const items = [
      ...selected
        .filter((c) => !existingCodes.includes(c))
        .map((code) => ({ diagnosis: code })),
      ...customs.map((text) => ({ custom_text: text })),
    ];
    if (!items.length) {
      showToast(t('clinical:nothing_to_add'), 'info');
      return;
    }
    try {
      await add.mutateAsync({ followUpId: followUp.id, items });
      setSelected([]);
      setCustoms([]);
      showToast(t('common:saved'), 'success');
    } catch (e) {
      const msg = e?.code === 'diagnosis_locked'
        ? t('clinical:diagnosis_locked_msg')
        : (e?.message || t('common:error'));
      showToast(msg, 'error');
    }
  };

  const onRemove = async (row) => {
    try {
      await remove.mutateAsync({ followUpId: followUp.id, id: row.id });
    } catch (e) {
      const msg = e?.code === 'diagnosis_locked'
        ? t('clinical:diagnosis_locked_msg')
        : (e?.message || t('common:error'));
      showToast(msg, 'error');
    }
  };

  const onAddNote = async () => {
    if (!noteText.trim()) return;
    try {
      await addNote.mutateAsync({ followUpId: followUp.id, text: noteText.trim() });
      setNoteText('');
      showToast(t('clinical:note_added'), 'success');
    } catch (e) {
      showToast(e?.message || t('common:error'), 'error');
    }
  };

  const { data: history } = usePatientTimeline(followUp?.patient?.id, 'diagnoses');
  const historyRaw = Array.isArray(history) ? history : (history?.items || history?.results || []);
  const historyItems = historyRaw.map((row) => ({
    id: row.id || row.encounter_date,
    date: formatDate(row.encounter_date, lang),
    title: t('clinical:diagnoses'),
    icon: 'ClipboardList',
    tone: row.diagnosis_locked ? 'info' : 'brand',
    children: (
      <ul className="chips-row">
        {(row.diagnoses || []).map((d, i) => (
          <li key={(d.diagnosis?.code || d.code || d.custom_text) + i} className="chip-item">
            {d.custom_text ? (
              <span><Icon name="Sparkles" size="xs" /> {d.custom_text}</span>
            ) : (
              lang === 'ar'
                ? (d.diagnosis?.name_ar || d.diagnosis?.name_en)
                : (d.diagnosis?.name_en || d.diagnosis?.name_ar)
            )}
          </li>
        ))}
        {(!row.diagnoses || row.diagnoses.length === 0) && (
          <span className="text-muted">—</span>
        )}
      </ul>
    ),
  }));

  return (
    <div className="checklist-tab">
      <SectionCard
        icon="ClipboardList"
        title={t('clinical:current_diagnoses')}
        subtitle={t('clinical:current_diagnoses_hint')}
        tone={locked ? 'warning' : 'brand'}
      >
        {lockedForRole && (
          <div className="lock-banner">
            <Icon name="Lock" size="sm" />
            <span>{t('clinical:diagnosis_locked_by_doctor')}</span>
          </div>
        )}
        {currentRows.length === 0 ? (
          <p className="text-muted text-sm">{t('clinical:none_recorded')}</p>
        ) : (
          <ul className="chips-row">
            {currentRows.map((row) => (
              <li key={row.id} className={`chip-item ${lockedForRole ? 'chip-locked' : 'chip-removable'}`}>
                <span>
                  {row.custom_text ? (
                    <>
                      <Icon name="Sparkles" size="xs" /> {row.custom_text}
                    </>
                  ) : (
                    lang === 'ar'
                      ? (row.diagnosis?.name_ar || row.diagnosis?.name_en || row.diagnosis?.code)
                      : (row.diagnosis?.name_en || row.diagnosis?.name_ar || row.diagnosis?.code)
                  )}
                </span>
                {canEdit && !lockedForRole && (
                  <button
                    type="button"
                    onClick={() => onRemove(row)}
                    aria-label={t('common:remove')}
                  >
                    <Icon name="X" size="xs" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {canEdit && !lockedForRole && (
        <SectionCard
          icon="Plus"
          title={t('clinical:add_diagnoses')}
          subtitle={t('clinical:picker_hint')}
        >
          <CategoryCheckboxPicker
            categories={categories}
            value={selected}
            onChange={setSelected}
            searchPlaceholder={t('clinical:search_diagnoses')}
            allowCustom={allowCustom}
            customItems={customs}
            onAddCustom={(text) => setCustoms((c) => [...c, text])}
            onRemoveCustom={(text) => setCustoms((c) => c.filter((x) => x !== text))}
          />
          <div className="checklist-submit-row">
            <Button
              variant="primary"
              loading={add.isPending}
              startIcon={<Icon name="Plus" size="sm" />}
              onClick={onSubmit}
              disabled={selected.length === 0 && customs.length === 0}
            >
              {t('clinical:add_selected', { count: selected.length + customs.length })}
            </Button>
          </div>
        </SectionCard>
      )}

      {isAssistant && (
        <SectionCard
          icon="MessageSquare"
          title={t('clinical:assistant_note')}
          subtitle={t('clinical:assistant_note_hint')}
        >
          <div className="form-field">
            <textarea
              rows={3}
              placeholder={t('clinical:assistant_note_placeholder')}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
            />
          </div>
          <div className="checklist-submit-row">
            <Button
              variant="secondary"
              size="sm"
              loading={addNote.isPending}
              startIcon={<Icon name="Send" size="sm" />}
              onClick={onAddNote}
              disabled={!noteText.trim()}
            >
              {t('clinical:send_note')}
            </Button>
          </div>
        </SectionCard>
      )}

      <SectionCard
        icon="History"
        title={t('clinical:diagnoses_history')}
        subtitle={t('clinical:history_chronological_hint')}
      >
        <Timeline items={historyItems} emptyText={t('clinical:no_history')} icon="ClipboardList" />
      </SectionCard>
    </div>
  );
}

function buildGrouping(catRes, itemRes) {
  const cats = catRes?.results || catRes || [];
  const items = itemRes?.results || itemRes || [];
  const byCat = {};
  cats.forEach((c) => {
    byCat[c.code] = { code: c.code, name_en: c.name_en, name_ar: c.name_ar, items: [] };
  });
  byCat.__uncategorized = { code: '__uncat', name_en: 'Other', name_ar: 'أخرى', items: [] };
  items.forEach((it) => {
    const ccode = typeof it.category === 'object' ? it.category?.code : it.category;
    if (ccode && byCat[ccode]) byCat[ccode].items.push(it);
    else byCat.__uncategorized.items.push(it);
  });
  return Object.values(byCat).filter((c) => c.items.length > 0);
}
