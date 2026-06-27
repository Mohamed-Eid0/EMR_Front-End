import { useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { joinNameSections } from '../../utils/formatters';
import Icon from './Icon';
import './FiveSectionNameInput.css';

export default function FiveSectionNameInput({
  name = 'name',
  required = true,
  showPreview = true,
}) {
  const { t } = useTranslation(['patients', 'validation']);
  const { register, setValue, formState: { errors } } = useFormContext();
  const sections = useWatch({ name: [1, 2, 3, 4, 5].map((i) => `${name}_${i}`) });

  useEffect(() => {
    setValue(`${name}_full`, joinNameSections(sections), { shouldDirty: false });
  }, [sections, name, setValue]);

  return (
    <div className="five-name">
      <div className="five-name-grid">
        {[1, 2, 3, 4, 5].map((i) => {
          const fieldName = `${name}_${i}`;
          const err = errors?.[fieldName];
          return (
            <div key={fieldName} className="form-field">
              <label htmlFor={fieldName}>{t(`patients:name_section_${i}`)}</label>
              <input
                id={fieldName}
                type="text"
                autoComplete="off"
                {...register(fieldName, {
                  required: required ? 'required' : false,
                  pattern: {
                    value: /^[\p{L}\s'-]+$/u,
                    message: 'letters_only',
                  },
                })}
              />
              {err && (
                <span className="form-error">
                  <Icon name="AlertCircle" size="xs" />
                  {t(`validation:${err.message || 'required'}`)}
                </span>
              )}
            </div>
          );
        })}
      </div>
      {showPreview && (
        <div className="five-name-preview">
          <div className="five-name-preview-icon">
            <Icon name="UserCheck" size="md" />
          </div>
          <div className="five-name-preview-body">
            <div className="five-name-preview-label">{t('patients:name_preview')}</div>
            <div className="five-name-preview-value">
              {joinNameSections(sections) || '—'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
