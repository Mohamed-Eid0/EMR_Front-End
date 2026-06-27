import { useTranslation } from 'react-i18next';
import Icon from '../../../components/shared/Icon';
import './TreatmentItemRow.css';

/* Inline-editable row for one prescription item. */
export default function TreatmentItemRow({ item, index, onChange, onRemove, onMove, total }) {
  const { t } = useTranslation(['treatment', 'common']);

  const update = (field, value) => onChange({ ...item, [field]: value });

  return (
    <li className="tr-row">
      <div className="tr-row-handle" aria-hidden>
        <span className="tr-row-num">{index + 1}</span>
        <div className="tr-row-handle-arrows">
          {index > 0 && (
            <button
              type="button"
              onClick={() => onMove(index, index - 1)}
              aria-label={t('treatment:move_up')}
            >
              <Icon name="ChevronUp" size="xs" />
            </button>
          )}
          {index < total - 1 && (
            <button
              type="button"
              onClick={() => onMove(index, index + 1)}
              aria-label={t('treatment:move_down')}
            >
              <Icon name="ChevronDown" size="xs" />
            </button>
          )}
        </div>
      </div>

      <div className="tr-row-body">
        <div className="tr-row-name-row">
          <input
            className="tr-row-name"
            type="text"
            value={item.name || item.name_snapshot || ''}
            placeholder={t('treatment:item_name_placeholder')}
            onChange={(e) => update('name', e.target.value)}
          />
          <button
            type="button"
            className="tr-row-remove"
            onClick={() => onRemove(index)}
            aria-label={t('common:remove')}
          >
            <Icon name="Trash2" size="sm" />
          </button>
        </div>
        <div className="tr-row-grid">
          <Field
            icon="Pill"
            label={t('treatment:dose')}
            value={item.dose || ''}
            onChange={(v) => update('dose', v)}
            placeholder={t('treatment:dose_placeholder')}
          />
          <Field
            icon="Clock"
            label={t('treatment:frequency')}
            value={item.frequency || ''}
            onChange={(v) => update('frequency', v)}
            placeholder={t('treatment:frequency_placeholder')}
          />
          <Field
            icon="Calendar"
            label={t('treatment:duration')}
            value={item.duration || ''}
            onChange={(v) => update('duration', v)}
            placeholder={t('treatment:duration_placeholder')}
          />
        </div>
        <label className="tr-row-instructions">
          <span><Icon name="StickyNote" size="xs" /> {t('treatment:instructions')}</span>
          <input
            type="text"
            value={item.instructions || ''}
            placeholder={t('treatment:instructions_placeholder')}
            onChange={(e) => update('instructions', e.target.value)}
          />
        </label>
      </div>
    </li>
  );
}

function Field({ icon, label, value, onChange, placeholder }) {
  return (
    <label className="tr-field">
      <span><Icon name={icon} size="xs" /> {label}</span>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
