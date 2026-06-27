import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebounce } from '../../../hooks/useDebounce';
import { usePatients } from '../../patients/hooks';
import Icon from '../../../components/shared/Icon';
import './PatientPicker.css';

/* PatientPicker — searchable inline list of patients.
   Used in the follow-up reservation step and the dedup match panel. */
export default function PatientPicker({ value, onChange, placeholder }) {
  const { t } = useTranslation(['reservations', 'patients']);
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 300);

  const { data, isFetching } = usePatients(debounced ? { search: debounced, page_size: 8 } : { page_size: 0 });
  const results = debounced ? (data?.results || []) : [];

  return (
    <div className="patient-picker">
      <div className="patient-picker-search">
        <Icon name="Search" size="sm" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder || t('reservations:search_existing_patient')}
        />
        {isFetching && <Icon name="Loader2" size="sm" className="patient-picker-spinner" />}
      </div>

      {!debounced ? (
        <div className="patient-picker-hint">
          <Icon name="Search" size="sm" />
          {t('reservations:search_existing_patient')}
        </div>
      ) : results.length === 0 ? (
        <div className="patient-picker-empty">
          <Icon name="UserX" size="md" />
          {t('common:no_results')}
        </div>
      ) : (
        <ul className="patient-picker-list">
          {results.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                className={`patient-picker-item${value?.id === p.id ? ' selected' : ''}`}
                onClick={() => onChange(p)}
              >
                <div className="patient-picker-item-avatar">
                  {(p.full_name || '?').trim().charAt(0).toUpperCase()}
                </div>
                <div className="patient-picker-item-body">
                  <div className="patient-picker-item-name">{p.full_name}</div>
                  <div className="patient-picker-item-meta">
                    <code className="patient-code">{p.code}</code>
                    {p.primary_phone && <span dir="ltr" className="tabular-nums">{p.primary_phone}</span>}
                  </div>
                </div>
                {value?.id === p.id && (
                  <Icon name="CheckCircle2" size="md" className="patient-picker-item-check" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
