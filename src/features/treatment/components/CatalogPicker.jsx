import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '../../../components/shared/Icon';
import { useDebounce } from '../../../hooks/useDebounce';
import { useTreatmentCatalog } from '../hooks';
import './CatalogPicker.css';

/* CatalogPicker — searchable saved-treatment list.
   - Shows all catalog rows (paginated up to 200) filtered by debounced search.
   - Selected codes (catalog ids) are tracked; submit calls onAdd(items[]).
   - Ad-hoc field at the bottom for free-text additions.
*/
export default function CatalogPicker({ existingNames = [], onAdd, onClose }) {
  const { t, i18n } = useTranslation(['treatment', 'common']);
  const lang = i18n.language;
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search, 250);
  const { data, isLoading } = useTreatmentCatalog({ is_active: true, search: debounced || undefined });

  const [selected, setSelected] = useState(new Set());
  const [customs, setCustoms] = useState([]);

  const items = useMemo(() => (data?.results || data || []), [data]);

  const label = (it) =>
    lang === 'ar' ? (it.name_ar || it.name_en) : (it.name_en || it.name_ar);

  const isAlreadyPrescribed = (it) =>
    existingNames.includes(it.name_en) || existingNames.includes(it.name_ar) || existingNames.includes(label(it));

  const toggle = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const addCustom = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const text = String(fd.get('custom') || '').trim();
    if (!text) return;
    setCustoms((c) => [...c, text]);
    e.currentTarget.reset();
  };

  const removeCustom = (text) => setCustoms((c) => c.filter((x) => x !== text));

  const total = selected.size + customs.length;

  const submit = () => {
    const fromCatalog = items
      .filter((it) => selected.has(it.id))
      .map((it) => ({
        catalog_item: it.id,
        name: label(it),
        dose: it.default_dose || '',
        frequency: it.default_frequency || '',
        duration: it.default_duration || '',
        instructions: it.default_instructions || '',
      }));
    const fromCustom = customs.map((text) => ({ name: text }));
    onAdd([...fromCatalog, ...fromCustom]);
  };

  return (
    <div className="cp-root">
      <div className="cp-search">
        <Icon name="Search" size="sm" className="cp-search-icon" />
        <input
          type="search"
          placeholder={t('treatment:search_catalog')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          autoFocus
        />
        {search && (
          <button
            type="button"
            className="cp-search-clear"
            onClick={() => setSearch('')}
            aria-label={t('common:cancel')}
          >
            <Icon name="X" size="xs" />
          </button>
        )}
      </div>

      {total > 0 && (
        <div className="cp-summary">
          <div className="cp-summary-head">
            <Icon name="CheckSquare" size="sm" />
            <span>{t('treatment:selected_count', { count: total })}</span>
          </div>
          <ul className="cp-chips">
            {items
              .filter((it) => selected.has(it.id))
              .map((it) => (
                <li key={it.id} className="cp-chip">
                  <span>{label(it)}</span>
                  <button type="button" onClick={() => toggle(it.id)} aria-label={t('common:remove')}>
                    <Icon name="X" size="xs" />
                  </button>
                </li>
              ))}
            {customs.map((c) => (
              <li key={c} className="cp-chip cp-chip-custom">
                <Icon name="Sparkles" size="xs" />
                <span>{c}</span>
                <button type="button" onClick={() => removeCustom(c)} aria-label={t('common:remove')}>
                  <Icon name="X" size="xs" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="cp-list">
        {isLoading ? (
          <div className="cp-loading">{t('common:loading')}</div>
        ) : items.length === 0 ? (
          <div className="cp-empty">{t('treatment:no_catalog_items')}</div>
        ) : (
          <ul>
            {items.map((it) => {
              const on = selected.has(it.id);
              const dup = isAlreadyPrescribed(it);
              return (
                <li key={it.id} className={`cp-item ${on ? 'is-on' : ''} ${dup ? 'is-dup' : ''}`}>
                  <label>
                    <input type="checkbox" checked={on} onChange={() => toggle(it.id)} disabled={dup} />
                    <div className="cp-item-body">
                      <div className="cp-item-name">{label(it)}</div>
                      <div className="cp-item-meta">
                        {it.default_dose && <span><Icon name="Pill" size="xs" /> {it.default_dose}</span>}
                        {it.default_frequency && <span><Icon name="Clock" size="xs" /> {it.default_frequency}</span>}
                        {it.default_duration && <span><Icon name="Calendar" size="xs" /> {it.default_duration}</span>}
                      </div>
                    </div>
                    {dup && (
                      <span className="cp-item-dup">{t('treatment:already_added')}</span>
                    )}
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <form className="cp-custom" onSubmit={addCustom}>
        <Icon name="Plus" size="sm" className="cp-custom-icon" />
        <input type="text" name="custom" placeholder={t('treatment:add_custom_placeholder')} />
        <button type="submit" className="cp-custom-add">{t('common:create')}</button>
      </form>

      <div className="cp-foot">
        <button type="button" className="cp-foot-cancel" onClick={onClose}>
          {t('common:cancel')}
        </button>
        <button
          type="button"
          className="cp-foot-submit"
          onClick={submit}
          disabled={total === 0}
        >
          <Icon name="Plus" size="sm" />
          {t('treatment:add_to_prescription', { count: total })}
        </button>
      </div>
    </div>
  );
}
