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
  // Existing diagnoses staged for removal — committed only on Save Changes.
  const [pendingRemoveIds, setPendingRemoveIds] = useState([]);
  const [saving, setSaving] = useState(false);

  const togglePendingRemove = (id) => {
    setPendingRemoveIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const hasPendingChanges =
    selected.length > 0 || customs.length > 0 || pendingRemoveIds.length > 0;

  const onSaveChanges = async () => {
    if (!hasPendingChanges) {
      showToast(t('clinical:nothing_to_add'), 'info');
      return;
    }
    setSaving(true);
    try {
      // 1. Add new selections + customs.
      const itemsToAdd = [
        ...selected
          .filter((c) => !existingCodes.includes(c))
          .map((code) => ({ diagnosis: code })),
        ...customs.map((text) => ({ custom_text: text })),
      ];
      if (itemsToAdd.length) {
        await add.mutateAsync({ followUpId: followUp.id, items: itemsToAdd });
      }
      // 2. Remove staged rows (sequentially so any 403 surfaces a single message).
      for (const id of pendingRemoveIds) {
        await remove.mutateAsync({ followUpId: followUp.id, id });
      }
      setSelected([]);
      setCustoms([]);
      setPendingRemoveIds([]);
      showToast(t('common:saved'), 'success');
    } catch (e) {
      const msg = e?.code === 'diagnosis_locked'
        ? t('clinical:diagnosis_locked_msg')
        : (e?.message || t('common:error'));
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const onDiscardChanges = () => {
    setSelected([]);
    setCustoms([]);
    setPendingRemoveIds([]);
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
            {currentRows.map((row) => {
              const pending = pendingRemoveIds.includes(row.id);
              const canTouch = canEdit && !lockedForRole;
              return (
                <li
                  key={row.id}
                  className={`chip-item ${lockedForRole ? 'chip-locked' : 'chip-removable'} ${pending ? 'chip-pending-remove' : ''}`}
                >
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
                  {canTouch && (
                    <button
                      type="button"
                      onClick={() => togglePendingRemove(row.id)}
                      aria-label={pending ? t('common:undo', { defaultValue: 'Undo' }) : t('common:remove')}
                      title={pending ? t('clinical:undo_remove') : t('common:remove')}
                    >
                      <Icon name={pending ? 'Undo2' : 'X'} size="xs" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {canEdit && !lockedForRole && hasPendingChanges && (
          <div className="checklist-save-row">
            <span className="checklist-dirty-pill">
              <Icon name="AlertCircle" size="xs" />
              {t('clinical:unsaved_diagnoses_changes', {
                add: selected.length + customs.length,
                remove: pendingRemoveIds.length,
              })}
            </span>
            <div className="checklist-save-actions">
              <Button type="button" variant="ghost" size="sm" onClick={onDiscardChanges}>
                {t('common:cancel')}
              </Button>
              <Button
                variant="primary"
                size="sm"
                loading={saving || add.isPending || remove.isPending}
                startIcon={<Icon name="Save" size="sm" />}
                onClick={onSaveChanges}
              >
                {t('clinical:save_diagnoses_changes')}
              </Button>
            </div>
          </div>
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
            <span className="checklist-hint-inline">
              <Icon name="Info" size="xs" />
              {t('clinical:diagnoses_save_hint')}
            </span>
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
