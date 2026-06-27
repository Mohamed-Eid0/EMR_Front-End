import { useFormContext, useFieldArray, Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Button from '../Button';
import Icon from './Icon';
import './PhoneListInput.css';

const PHONE_LABELS = ['mobile', 'home', 'relative', 'work'];

export default function PhoneListInput({ name = 'phones' }) {
  const { t } = useTranslation(['patients', 'enums', 'validation', 'common']);
  const { control, register, formState: { errors } } = useFormContext();
  const { fields, append, remove, update } = useFieldArray({ control, name });

  const setPrimary = (index) => {
    fields.forEach((f, i) => update(i, { ...f, is_primary: i === index }));
  };

  return (
    <div className="phone-list">
      <div className="phone-list-rows">
        {fields.map((field, idx) => (
          <div key={field.id} className="phone-row">
            <div className="form-field">
              <label htmlFor={`${name}-${idx}-number`}>{t('patients:phone_number')}</label>
              <input
                id={`${name}-${idx}-number`}
                type="tel"
                dir="ltr"
                {...register(`${name}.${idx}.number`, {
                  required: 'required',
                  pattern: { value: /^\+?[0-9\s-]{6,20}$/, message: 'invalid_phone' },
                })}
              />
              {errors?.[name]?.[idx]?.number && (
                <span className="form-error">
                  <Icon name="AlertCircle" size="xs" />
                  {t(`validation:${errors[name][idx].number.message}`)}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor={`${name}-${idx}-label`}>{t('patients:phone_label')}</label>
              <select id={`${name}-${idx}-label`} {...register(`${name}.${idx}.label`)}>
                {PHONE_LABELS.map((code) => (
                  <option key={code} value={code}>{t(`enums:phone_label.${code}`)}</option>
                ))}
              </select>
            </div>

            <div className="phone-row-primary">
              <Controller
                control={control}
                name={`${name}.${idx}.is_primary`}
                render={({ field: f }) => (
                  <label className="phone-primary-toggle">
                    <input
                      type="radio"
                      checked={!!f.value}
                      onChange={() => setPrimary(idx)}
                      name={`${name}-primary`}
                    />
                    <span>{t('patients:phone_is_primary')}</span>
                  </label>
                )}
              />
            </div>

            <button
              type="button"
              className="phone-row-remove"
              onClick={() => remove(idx)}
              disabled={fields.length <= 1}
              aria-label={t('patients:remove_phone')}
            >
              <Icon name="Trash2" size="sm" />
            </button>
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="secondary"
        size="sm"
        startIcon={<Icon name="Plus" size="sm" />}
        onClick={() =>
          append({
            number: '',
            label: 'mobile',
            is_primary: fields.length === 0,
          })
        }
      >
        {t('patients:add_phone')}
      </Button>
    </div>
  );
}
