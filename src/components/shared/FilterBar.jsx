import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebounce } from '../../hooks/useDebounce';
import Icon from './Icon';
import './FilterBar.css';

/* FilterBar — declarative filter row.
   Filter shapes:
     { name, type: 'search', placeholder?, debounceMs? }
     { name, type: 'select', label?, options: [{value, label}] }
     { name, type: 'date',   label? }
     { name, type: 'daterange', label? }
*/
export default function FilterBar({ filters = [], values, onChange, onReset }) {
  const { t } = useTranslation('common');
  const hasValues = Object.values(values || {}).some((v) =>
    v && (typeof v === 'object' ? Object.values(v).some(Boolean) : true),
  );

  return (
    <div className="filter-bar">
      {filters.map((f) => {
        if (f.type === 'search') {
          return (
            <SearchInput
              key={f.name}
              placeholder={f.placeholder || t('search')}
              value={values[f.name] || ''}
              onCommit={(v) => onChange({ ...values, [f.name]: v })}
              debounceMs={f.debounceMs}
            />
          );
        }
        if (f.type === 'select') {
          return (
            <label key={f.name} className="filter-control">
              {f.label && <span className="filter-label">{f.label}</span>}
              <select
                value={values[f.name] ?? ''}
                onChange={(e) => onChange({ ...values, [f.name]: e.target.value || undefined })}
              >
                <option value="">{f.allLabel || t('all')}</option>
                {(f.options || []).map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
          );
        }
        if (f.type === 'date') {
          return (
            <label key={f.name} className="filter-control">
              {f.label && <span className="filter-label">{f.label}</span>}
              <input
                type="date"
                value={values[f.name] || ''}
                onChange={(e) => onChange({ ...values, [f.name]: e.target.value || undefined })}
              />
            </label>
          );
        }
        if (f.type === 'numberrange') {
          const range = values[f.name] || {};
          return (
            <fieldset key={f.name} className="filter-control filter-range">
              {f.label && <legend className="filter-label">{f.label}</legend>}
              <input
                type="number"
                placeholder={f.minPlaceholder || 'min'}
                value={range.min ?? ''}
                min={f.min}
                max={f.max}
                onChange={(e) =>
                  onChange({ ...values, [f.name]: { ...range, min: e.target.value === '' ? undefined : Number(e.target.value) } })
                }
              />
              <Icon name="ArrowRight" size="xs" className="icon-directional filter-range-sep" />
              <input
                type="number"
                placeholder={f.maxPlaceholder || 'max'}
                value={range.max ?? ''}
                min={f.min}
                max={f.max}
                onChange={(e) =>
                  onChange({ ...values, [f.name]: { ...range, max: e.target.value === '' ? undefined : Number(e.target.value) } })
                }
              />
            </fieldset>
          );
        }
        if (f.type === 'multiselect') {
          return (
            <MultiSelectControl
              key={f.name}
              label={f.label}
              options={f.options || []}
              value={values[f.name] || []}
              onChange={(v) => onChange({ ...values, [f.name]: v.length ? v : undefined })}
              placeholder={f.placeholder || t('select')}
            />
          );
        }
        if (f.type === 'daterange') {
          const range = values[f.name] || {};
          return (
            <fieldset key={f.name} className="filter-control filter-range">
              {f.label && <legend className="filter-label">{f.label}</legend>}
              <input
                type="date"
                value={range.from || ''}
                onChange={(e) =>
                  onChange({ ...values, [f.name]: { ...range, from: e.target.value || undefined } })
                }
              />
              <Icon name="ArrowRight" size="xs" className="icon-directional filter-range-sep" />
              <input
                type="date"
                value={range.to || ''}
                onChange={(e) =>
                  onChange({ ...values, [f.name]: { ...range, to: e.target.value || undefined } })
                }
              />
            </fieldset>
          );
        }
        return null;
      })}

      {hasValues && onReset && (
        <button type="button" className="filter-reset" onClick={onReset}>
          <Icon name="XCircle" size="sm" />
          <span>{t('cancel')}</span>
        </button>
      )}
    </div>
  );
}

function MultiSelectControl({ label, options, value, onChange, placeholder }) {
  const { t } = useTranslation('common');
  const [open, setOpen] = useState(false);
  const valueSet = new Set(value);

  const toggle = (v) => {
    if (valueSet.has(v)) onChange(value.filter((x) => x !== v));
    else onChange([...value, v]);
  };

  const labels = options
    .filter((o) => valueSet.has(o.value))
    .map((o) => o.label)
    .join(', ');

  return (
    <div className="filter-control filter-multi">
      {label && <span className="filter-label">{label}</span>}
      <button
        type="button"
        className="filter-multi-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className={value.length ? '' : 'filter-multi-placeholder'}>
          {value.length ? labels : placeholder}
        </span>
        <span className="filter-multi-tail">
          {value.length > 0 && (
            <span className="filter-multi-count">{value.length}</span>
          )}
          <Icon name="ChevronDown" size="xs" />
        </span>
      </button>
      {open && (
        <>
          <div className="filter-multi-overlay" onClick={() => setOpen(false)} />
          <ul className="filter-multi-popover" role="listbox">
            {options.length === 0 ? (
              <li className="filter-multi-empty">{t('no_results')}</li>
            ) : (
              options.map((o) => {
                const on = valueSet.has(o.value);
                return (
                  <li key={o.value}>
                    <button
                      type="button"
                      className={`filter-multi-option ${on ? 'is-on' : ''}`}
                      onClick={() => toggle(o.value)}
                    >
                      <Icon name={on ? 'CheckSquare' : 'Square'} size="sm" />
                      <span>{o.label}</span>
                    </button>
                  </li>
                );
              })
            )}
            {value.length > 0 && (
              <li className="filter-multi-clear">
                <button type="button" onClick={() => onChange([])}>
                  <Icon name="XCircle" size="xs" />
                  {t('cancel')}
                </button>
              </li>
            )}
          </ul>
        </>
      )}
    </div>
  );
}

function SearchInput({ value, onCommit, placeholder, debounceMs = 300 }) {
  const [local, setLocal] = useState(value);
  const debounced = useDebounce(local, debounceMs);

  useEffect(() => { setLocal(value); }, [value]);
  useEffect(() => {
    if (debounced !== value) onCommit(debounced || undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return (
    <div className="filter-search">
      <Icon name="Search" size="sm" className="filter-search-icon" />
      <input
        type="search"
        placeholder={placeholder}
        value={local}
        onChange={(e) => setLocal(e.target.value)}
      />
      {local && (
        <button
          type="button"
          className="filter-search-clear"
          onClick={() => setLocal('')}
          aria-label="clear"
        >
          <Icon name="X" size="xs" />
        </button>
      )}
    </div>
  );
}
