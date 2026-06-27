import { useMemo, useRef, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from './Icon';
import { useDebounce } from '../../hooks/useDebounce';
import './CategoryCheckboxPicker.css';

/* CategoryCheckboxPicker
   Used by symptoms, diagnoses, and (later) multi-diagnosis filter.

   Props:
     categories: [{ code, name_en, name_ar, items: [{code, name_en, name_ar}] }]
     value: string[] (selected item codes)
     onChange: (string[]) => void
     searchPlaceholder?: string
     allowCustom?: boolean
     customItems?: string[]                 (free-text values; rendered as chips)
     onAddCustom?: (text: string) => void
     onRemoveCustom?: (text: string) => void
     labelFor?: (item) => string           (name picker; defaults to current language)
*/
export default function CategoryCheckboxPicker({
  categories = [],
  value = [],
  onChange,
  searchPlaceholder,
  allowCustom = false,
  customItems = [],
  onAddCustom,
  onRemoveCustom,
  labelFor,
}) {
  const { t, i18n } = useTranslation(['common', 'clinical']);
  const lang = i18n.language;
  const localized = labelFor || ((o) =>
    lang === 'ar' ? (o.name_ar || o.name_en || o.code) : (o.name_en || o.name_ar || o.code));

  const [openCats, setOpenCats] = useState(() => new Set(categories.map((c) => c.code)));
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search, 200);

  // Always open all when actively searching so matches are visible
  const isSearching = !!debounced.trim();

  const valueSet = useMemo(() => new Set(value), [value]);

  const filteredCats = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    if (!q) return categories;
    return categories
      .map((c) => ({
        ...c,
        items: (c.items || []).filter((it) => localized(it).toLowerCase().includes(q)),
      }))
      .filter((c) => c.items.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced, categories, lang]);

  const toggleCat = (code) => {
    setOpenCats((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  };

  const toggleItem = (code) => {
    if (valueSet.has(code)) onChange(value.filter((v) => v !== code));
    else onChange([...value, code]);
  };

  const setBulk = (cat, selectAll) => {
    const codes = (cat.items || []).map((i) => i.code);
    if (selectAll) {
      const next = new Set(value);
      codes.forEach((c) => next.add(c));
      onChange([...next]);
    } else {
      const drop = new Set(codes);
      onChange(value.filter((v) => !drop.has(v)));
    }
  };

  const onSubmitCustom = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const text = String(fd.get('custom') || '').trim();
    if (!text) return;
    onAddCustom?.(text);
    e.currentTarget.reset();
  };

  // Selected summary — items by code + custom
  const summaryItems = useMemo(() => {
    const map = new Map();
    categories.forEach((c) => (c.items || []).forEach((it) => map.set(it.code, it)));
    return value
      .map((code) => map.get(code))
      .filter(Boolean)
      .map((it) => ({ code: it.code, label: localized(it), custom: false }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, categories, lang]);

  const totalSelected = summaryItems.length + (customItems?.length || 0);

  return (
    <div className="ccp">
      <div className="ccp-search">
        <Icon name="Search" size="sm" className="ccp-search-icon" />
        <input
          type="search"
          placeholder={searchPlaceholder || t('common:search')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button
            type="button"
            className="ccp-search-clear"
            onClick={() => setSearch('')}
            aria-label={t('common:cancel')}
          >
            <Icon name="X" size="xs" />
          </button>
        )}
      </div>

      {totalSelected > 0 && (
        <div className="ccp-summary">
          <div className="ccp-summary-head">
            <Icon name="CheckSquare" size="sm" />
            <span>{t('clinical:selected_count', { count: totalSelected })}</span>
          </div>
          <ul className="ccp-chips">
            {summaryItems.map((s) => (
              <li key={s.code} className="ccp-chip">
                <span>{s.label}</span>
                <button
                  type="button"
                  onClick={() => toggleItem(s.code)}
                  aria-label={t('common:remove')}
                >
                  <Icon name="X" size="xs" />
                </button>
              </li>
            ))}
            {customItems?.map((c) => (
              <li key={`custom-${c}`} className="ccp-chip ccp-chip-custom">
                <Icon name="Sparkles" size="xs" />
                <span>{c}</span>
                <button
                  type="button"
                  onClick={() => onRemoveCustom?.(c)}
                  aria-label={t('common:remove')}
                >
                  <Icon name="X" size="xs" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="ccp-categories">
        {filteredCats.length === 0 && (
          <div className="ccp-empty">{t('common:no_results')}</div>
        )}
        {filteredCats.map((cat) => (
          <Category
            key={cat.code}
            cat={cat}
            isOpen={isSearching || openCats.has(cat.code)}
            onToggle={() => toggleCat(cat.code)}
            valueSet={valueSet}
            onItem={toggleItem}
            onBulk={setBulk}
            labelFor={localized}
          />
        ))}
      </div>

      {allowCustom && (
        <form className="ccp-custom" onSubmit={onSubmitCustom}>
          <Icon name="Plus" size="sm" className="ccp-custom-icon" />
          <input
            type="text"
            name="custom"
            placeholder={t('clinical:add_custom_placeholder')}
          />
          <button type="submit" className="ccp-custom-add">
            {t('common:create')}
          </button>
        </form>
      )}
    </div>
  );
}

function Category({ cat, isOpen, onToggle, valueSet, onItem, onBulk, labelFor }) {
  const items = cat.items || [];
  const total = items.length;
  const selected = items.filter((i) => valueSet.has(i.code)).length;
  const state = selected === 0 ? 'unchecked' : selected === total ? 'checked' : 'indeterminate';
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = state === 'indeterminate';
  }, [state]);

  const onHeaderToggle = (e) => {
    e.stopPropagation();
    const willSelect = state !== 'checked'; // unchecked OR indeterminate → select all
    onBulk(cat, willSelect);
  };

  const ariaChecked = state === 'indeterminate' ? 'mixed' : (state === 'checked' ? 'true' : 'false');
  const label = labelFor(cat);

  return (
    <div className={`ccp-cat ${isOpen ? 'is-open' : ''}`}>
      <div className="ccp-cat-head">
        <input
          ref={ref}
          type="checkbox"
          checked={state === 'checked'}
          aria-checked={ariaChecked}
          onChange={onHeaderToggle}
          aria-label={label}
        />
        <button
          type="button"
          className="ccp-cat-title"
          aria-expanded={isOpen}
          onClick={onToggle}
        >
          <Icon name="ChevronRight" size="sm" className={`ccp-caret icon-directional ${isOpen ? 'is-open' : ''}`} />
          <span>{label}</span>
          <span className="ccp-cat-count">{selected}/{total}</span>
        </button>
      </div>
      {isOpen && (
        <ul className="ccp-items">
          {items.map((it) => {
            const on = valueSet.has(it.code);
            return (
              <li key={it.code} className={`ccp-item ${on ? 'is-on' : ''}`}>
                <label>
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => onItem(it.code)}
                  />
                  <span>{labelFor(it)}</span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
