import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '../../../components/shared/Icon';
import Button from '../../../components/Button';
import Timeline from '../../../components/shared/Timeline';
import CategoryCheckboxPicker from '../../../components/shared/CategoryCheckboxPicker';
import SectionCard from '../components/SectionCard';
import {
  useCatalogSymptoms,
  useSymptomCategories,
  useAddSymptoms,
  useRemoveSymptom,
  usePatientTimeline,
} from '../hooks';
import { useToast } from '../../../context/useToast';
import { formatDate } from '../../../utils/formatters';
import './ChecklistTab.css';

/* SymptomsTab — multi-select picker (category accordion) + history. */
export default function SymptomsTab({ followUp, canEdit }) {
  const { t, i18n } = useTranslation(['clinical', 'common']);
  const { showToast } = useToast();
  const lang = i18n.language;

  const { data: catRes } = useSymptomCategories();
  const { data: itemRes } = useCatalogSymptoms();
  const add = useAddSymptoms();
  const remove = useRemoveSymptom();

  const categories = useMemo(() => buildGrouping(catRes, itemRes), [catRes, itemRes]);

  const currentRows = useMemo(() => followUp?.symptoms || [], [followUp]);
  const existingCodes = useMemo(
    () => currentRows.map((s) => s.symptom?.code || s.symptom).filter(Boolean),
    [currentRows],
  );

  const [selected, setSelected] = useState([]);

  const onSubmit = async () => {
    const toAdd = selected.filter((c) => !existingCodes.includes(c));
    if (!toAdd.length) {
      showToast(t('clinical:nothing_to_add'), 'info');
      return;
    }
    try {
      await add.mutateAsync({
        followUpId: followUp.id,
        items: toAdd.map((code) => ({ symptom: code })),
      });
      setSelected([]);
      showToast(t('common:saved'), 'success');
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

  const { data: history } = usePatientTimeline(followUp?.patient?.id, 'symptoms');
  const historyRaw = Array.isArray(history) ? history : (history?.items || history?.results || []);
  const historyItems = historyRaw.map((row) => ({
    id: row.id || row.encounter_date,
    date: formatDate(row.encounter_date, lang),
    title: t('clinical:symptoms'),
    icon: 'Activity',
    children: (
      <ul className="chips-row">
        {(row.symptoms || []).map((s, i) => (
          <li key={(s.symptom?.code || s.code) + i} className="chip-item">
            {lang === 'ar'
              ? (s.symptom?.name_ar || s.symptom?.name_en || s.name_ar || s.name_en)
              : (s.symptom?.name_en || s.symptom?.name_ar || s.name_en || s.name_ar)}
          </li>
        ))}
        {(!row.symptoms || row.symptoms.length === 0) && (
          <span className="text-muted">—</span>
        )}
      </ul>
    ),
  }));

  return (
    <div className="checklist-tab">
      <SectionCard
        icon="Stethoscope"
        title={t('clinical:current_symptoms')}
        subtitle={t('clinical:current_symptoms_hint')}
        tone="brand"
      >
        {currentRows.length === 0 ? (
          <p className="text-muted text-sm">{t('clinical:none_recorded')}</p>
        ) : (
          <ul className="chips-row">
            {currentRows.map((row) => (
              <li key={row.id} className="chip-item chip-removable">
                <span>
                  {lang === 'ar'
                    ? (row.symptom?.name_ar || row.symptom?.name_en || row.symptom?.code)
                    : (row.symptom?.name_en || row.symptom?.name_ar || row.symptom?.code)}
                </span>
                {canEdit && (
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

      {canEdit && (
        <SectionCard
          icon="Plus"
          title={t('clinical:add_symptoms')}
          subtitle={t('clinical:picker_hint')}
        >
          <CategoryCheckboxPicker
            categories={categories}
            value={selected}
            onChange={setSelected}
            searchPlaceholder={t('clinical:search_symptoms')}
          />
          <div className="checklist-submit-row">
            <Button
              variant="primary"
              loading={add.isPending}
              startIcon={<Icon name="Plus" size="sm" />}
              onClick={onSubmit}
              disabled={selected.length === 0}
            >
              {t('clinical:add_selected', { count: selected.length })}
            </Button>
          </div>
        </SectionCard>
      )}

      <SectionCard
        icon="History"
        title={t('clinical:symptoms_history')}
        subtitle={t('clinical:history_chronological_hint')}
      >
        <Timeline items={historyItems} emptyText={t('clinical:no_history')} icon="Activity" />
      </SectionCard>
    </div>
  );
}

/* Build [{code,name_*,items:[…]}] from the two endpoint shapes.
   Items may include a `category` ref (object {code,…} or just code). */
function buildGrouping(catRes, itemRes) {
  const cats = catRes?.results || catRes || [];
  const items = itemRes?.results || itemRes || [];
  const byCat = {};
  cats.forEach((c) => {
    byCat[c.code] = { code: c.code, name_en: c.name_en, name_ar: c.name_ar, items: [] };
  });
  byCat.__uncategorized = { code: '__uncat', name_en: 'Other', name_ar: 'أخرى', items: [] };
  items.forEach((it) => {
    const ccode = typeof it.category === 'object'
      ? it.category?.code
      : it.category;
    if (ccode && byCat[ccode]) byCat[ccode].items.push(it);
    else byCat.__uncategorized.items.push(it);
  });
  return Object.values(byCat).filter((c) => c.items.length > 0);
}
