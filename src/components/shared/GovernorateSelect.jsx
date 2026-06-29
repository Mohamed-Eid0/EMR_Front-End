import { useMemo, useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import Icon from './Icon';
import { metaApi } from '../../api/meta.api';
import './GovernorateSelect.css';

/* Searchable governorate picker with "Foreign patient" toggle.
   value: { governorate: string, is_foreign: boolean }
   onChange({ governorate, is_foreign }) — emits the pair atomically so the
   two flags never disagree. */
export default function GovernorateSelect({
  value,
  onChange,
  required = true,
  invalid = false,
  id = 'governorate',
}) {
  const { t, i18n } = useTranslation(['patients', 'common']);
  const lang = i18n.language;
  const { data: meta } = useQuery({
    queryKey: ['meta-choices'],
    queryFn: metaApi.choices,
    staleTime: 5 * 60_000,
  });

  const govs = useMemo(() => meta?.governorates || [], [meta]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const label = (o) =>
    lang === 'ar' ? (o.label_ar || o.label_en || o.value) : (o.label_en || o.label_ar || o.value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return govs;
    return govs.filter((o) =>
      (o.label_en || '').toLowerCase().includes(q) ||
      (o.label_ar || '').toLowerCase().includes(q) ||
      (o.value || '').toLowerCase().includes(q),
    );
  }, [govs, query]);

  const isForeign = !!value?.is_foreign;
  const selected = value?.governorate || '';
  const selectedLabel = govs.find((o) => o.value === selected);

  const pick = (code) => {
    onChange({ governorate: code, is_foreign: false });
    setOpen(false);
    setQuery('');
  };
  const toggleForeign = () => {
    onChange({ governorate: '', is_foreign: !isForeign });
    setOpen(false);
  };

  return (
    <div className={`gov-select ${invalid ? 'gov-select-invalid' : ''}`} ref={wrapRef}>
      <label htmlFor={id}>
        {t('patients:region')}
        {required && <span className="gov-req"> *</span>}
      </label>

      <button
        id={id}
        type="button"
        className={`gov-select-trigger ${isForeign ? 'gov-select-trigger-foreign' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Icon name={isForeign ? 'Plane' : 'MapPin'} size="sm" />
        <span className="gov-select-value">
          {isForeign
            ? t('patients:foreign_label')
            : selectedLabel
              ? label(selectedLabel)
              : t('patients:filter_governorate_placeholder')}
        </span>
        <Icon name={open ? 'ChevronUp' : 'ChevronDown'} size="xs" />
      </button>

      {open && (
        <div className="gov-select-pop" role="listbox">
          <div className="gov-select-search">
            <Icon name="Search" size="xs" />
            <input
              type="text"
              autoFocus
              placeholder={t('patients:governorate_search_placeholder')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button
            type="button"
            className={`gov-select-option gov-select-foreign ${isForeign ? 'is-selected' : ''}`}
            onClick={toggleForeign}
          >
            <Icon name="Plane" size="sm" />
            <span>{t('patients:foreign_label')}</span>
            <span className="gov-select-foreign-hint">{t('patients:is_foreign_hint')}</span>
          </button>
          <ul className="gov-select-list">
            {filtered.map((o) => (
              <li key={o.value}>
                <button
                  type="button"
                  className={`gov-select-option ${selected === o.value ? 'is-selected' : ''}`}
                  onClick={() => pick(o.value)}
                >
                  <span>{label(o)}</span>
                  {selected === o.value && <Icon name="Check" size="xs" />}
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="gov-select-empty">{t('common:no_results')}</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
