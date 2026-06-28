import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '../../../components/shared/Icon';
import { formatDate } from '../../../utils/formatters';
import { usePatientTreatmentHistory } from '../hooks';
import './TreatmentHistory.css';

/* Treatment history timeline with diff vs. previous version.
   Backend stores `snapshot` as a plain JSON array of item dicts (see
   apps/treatment/services._items_to_snapshot). Older or alternate formats
   may wrap items in {items: [...]} — handle both via snapshotItems(). */
export default function TreatmentHistory({ patientId }) {
  const { t, i18n } = useTranslation(['treatment', 'common']);
  const lang = i18n.language;
  const { data, isLoading } = usePatientTreatmentHistory(patientId);

  const versions = useMemo(() => {
    const rows = Array.isArray(data) ? data : (data?.results || data?.items || []);
    return [...rows].sort((a, b) => (a.encounter_date || '').localeCompare(b.encounter_date || ''));
  }, [data]);

  if (isLoading) {
    return <div className="th-loading">{t('common:loading')}</div>;
  }

  if (!versions.length) {
    return (
      <div className="th-empty">
        <div className="th-empty-icon"><Icon name="History" size="lg" /></div>
        <p>{t('treatment:no_history')}</p>
      </div>
    );
  }

  return (
    <ol className="th-list">
      {versions.map((v, i) => {
        const prev = versions[i - 1];
        const diff = diffSnapshots(prev?.snapshot, v.snapshot);
        const isChanged = !!v.changed_from_previous && i > 0;
        const items = snapshotItems(v.snapshot);
        return (
          <li key={v.id} className={`th-card ${isChanged ? 'is-changed' : ''}`}>
            <div className="th-card-head">
              <span className={`th-marker ${isChanged ? 'is-changed' : ''}`}>
                <Icon name={isChanged ? 'Sparkles' : 'Pill'} size="xs" />
              </span>
              <time>{formatDate(v.encounter_date, lang)}</time>
              <span className="th-version">v{v.version}</span>
              {isChanged ? (
                <span className="th-tag th-tag-changed">
                  <Icon name="ArrowRightCircle" size="xs" className="icon-directional" />
                  {t('treatment:changed_from_previous')}
                </span>
              ) : i === 0 ? (
                <span className="th-tag th-tag-first">{t('treatment:first_prescription')}</span>
              ) : (
                <span className="th-tag th-tag-same">{t('treatment:unchanged')}</span>
              )}
            </div>
            {items.length === 0 ? (
              <p className="th-empty-items">{t('treatment:no_items_yet')}</p>
            ) : (
              <ul className="th-items">
                {items.map((it, idx) => {
                  const key = it.name_snapshot || it.name;
                  const flag = diff?.byName?.get(key);
                  return (
                    <li key={idx} className={`th-item th-item-${flag || 'same'}`}>
                      <Icon
                        name={flag === 'added' ? 'Plus' : flag === 'changed' ? 'Pencil' : 'Dot'}
                        size="xs"
                      />
                      <span className="th-item-name">{key}</span>
                      <span className="th-item-meta">
                        {it.dose && <span><Icon name="Pill" size="xs" /> <bdi>{it.dose}</bdi></span>}
                        {it.frequency && <span><Icon name="Clock" size="xs" /> {it.frequency}</span>}
                        {it.duration && <span><Icon name="Calendar" size="xs" /> {it.duration}</span>}
                      </span>
                    </li>
                  );
                })}
                {(diff?.removed || []).map((removed, ridx) => (
                  <li key={`r-${ridx}-${removed.name_snapshot || removed.name}`} className="th-item th-item-removed">
                    <Icon name="Minus" size="xs" />
                    <span className="th-item-name">{removed.name_snapshot || removed.name}</span>
                    <span className="th-item-tag">{t('treatment:removed')}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function snapshotItems(snapshot) {
  if (!snapshot) return [];
  if (Array.isArray(snapshot)) return snapshot;
  if (Array.isArray(snapshot.items)) return snapshot.items;
  return [];
}

function diffSnapshots(prev, current) {
  if (!current) return null;
  const prevItems = snapshotItems(prev);
  const curItems = snapshotItems(current);
  const prevByName = new Map(prevItems.map((p) => [p.name_snapshot || p.name, p]));
  const byName = new Map();
  curItems.forEach((it) => {
    const key = it.name_snapshot || it.name;
    if (!prevByName.has(key)) {
      byName.set(key, 'added');
    } else {
      const p = prevByName.get(key);
      const changed =
        (p.dose || '') !== (it.dose || '') ||
        (p.frequency || '') !== (it.frequency || '') ||
        (p.duration || '') !== (it.duration || '') ||
        (p.instructions || '') !== (it.instructions || '');
      if (changed) byName.set(key, 'changed');
    }
  });
  const curKeys = new Set(curItems.map((it) => it.name_snapshot || it.name));
  const removed = prevItems.filter((p) => !curKeys.has(p.name_snapshot || p.name));
  return { byName, removed };
}
