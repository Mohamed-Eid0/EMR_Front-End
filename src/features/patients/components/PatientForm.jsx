import { Controller, FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import Button from '../../../components/Button';
import Icon from '../../../components/shared/Icon';
import FiveSectionNameInput from '../../../components/shared/FiveSectionNameInput';
import PhoneListInput from '../../../components/shared/PhoneListInput';
import GovernorateSelect from '../../../components/shared/GovernorateSelect';
import DuplicatePatientCheck from './DuplicatePatientCheck';
import { metaApi } from '../../../api/meta.api';
import { patientSchema } from '../schemas';
import './PatientForm.css';

/* Shared patient form — used by registration and edit screens. */
export default function PatientForm({
  defaultValues,
  onSubmit,
  submitting = false,
  submitLabel,
  showCancel = false,
  onCancel,
  errorMessage,
  enableDuplicateCheck = false,
}) {
  const { t, i18n } = useTranslation(['patients', 'common', 'enums', 'validation']);

  const form = useForm({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      name_1: '', name_2: '', name_3: '', name_4: '', name_5: '',
      date_of_birth: '',
      gender: '',
      referral_source: '',
      address: '',
      father_occupation: '',
      mother_occupation: '',
      governorate: '',
      is_foreign: false,
      phones: [{ number: '', label: 'mobile', is_primary: true }],
      ...defaultValues,
    },
  });

  const { data: meta } = useQuery({
    queryKey: ['meta-choices'],
    queryFn: metaApi.choices,
    staleTime: 5 * 60_000,
  });

  const optionLabel = (o) =>
    i18n.language === 'ar' ? (o.label_ar || o.label_en || o.value) : (o.label_en || o.label_ar || o.value);

  return (
    <FormProvider {...form}>
      <form
        className="patient-form"
        onSubmit={form.handleSubmit(async (values) => {
          const payload = {
            ...values,
            phones: values.phones.map((p) => ({
              number: String(p.number).trim(),
              label: p.label || 'mobile',
              is_primary: !!p.is_primary,
            })),
          };
          // Ensure exactly one primary phone
          if (!payload.phones.some((p) => p.is_primary)) {
            payload.phones[0].is_primary = true;
          }
          await onSubmit(payload);
        })}
      >
        <section className="patient-form-section">
          <header className="patient-form-section-header">
            <Icon name="UserCircle2" size="md" />
            <h3>{t('patients:section_identity')}</h3>
          </header>
          <FiveSectionNameInput name="name" />
          {enableDuplicateCheck && <DuplicatePatientCheck />}
          <div className="form-section">
            <div className="form-field">
              <label htmlFor="date_of_birth">
                {t('patients:date_of_birth')} <span className="gov-req">*</span>
              </label>
              <input id="date_of_birth" type="date" {...form.register('date_of_birth')} />
              {form.formState.errors.date_of_birth && (
                <span className="form-error">{t('validation:required')}</span>
              )}
            </div>
            <div className="form-field">
              <label htmlFor="gender">
                {t('patients:gender')} <span className="gov-req">*</span>
              </label>
              <select id="gender" {...form.register('gender')}>
                <option value="">—</option>
                {(meta?.genders || []).map((o) => (
                  <option key={o.value} value={o.value}>{optionLabel(o)}</option>
                ))}
              </select>
              {form.formState.errors.gender && (
                <span className="form-error">{t('validation:required')}</span>
              )}
            </div>
            <div className="form-field">
              <label htmlFor="referral_source">{t('patients:referral_source')}</label>
              <select id="referral_source" {...form.register('referral_source')}>
                <option value="">—</option>
                {(meta?.referral_sources || []).map((o) => (
                  <option key={o.value} value={o.value}>{optionLabel(o)}</option>
                ))}
              </select>
            </div>
            <Controller
              name="governorate"
              control={form.control}
              render={({ field }) => (
                <GovernorateSelect
                  value={{
                    governorate: field.value || '',
                    is_foreign: form.watch('is_foreign'),
                  }}
                  onChange={({ governorate, is_foreign }) => {
                    field.onChange(governorate);
                    form.setValue('is_foreign', is_foreign, { shouldValidate: true });
                  }}
                  invalid={!!form.formState.errors.governorate}
                />
              )}
            />
            {form.formState.errors.governorate && (
              <span className="form-error">{t('patients:governorate_required')}</span>
            )}
          </div>
        </section>

        <section className="patient-form-section">
          <header className="patient-form-section-header">
            <Icon name="Phone" size="md" />
            <h3>{t('patients:section_contacts')}</h3>
          </header>
          <PhoneListInput name="phones" />
          <div className="form-field" style={{ marginBlockStart: '0.75rem' }}>
            <label htmlFor="address">{t('patients:address')}</label>
            <textarea id="address" rows={2} {...form.register('address')} />
          </div>
        </section>

        <section className="patient-form-section">
          <header className="patient-form-section-header">
            <Icon name="Users2" size="md" />
            <h3>{t('patients:section_family')}</h3>
          </header>
          <div className="form-section">
            <div className="form-field">
              <label htmlFor="father_occupation">{t('patients:father_occupation')}</label>
              <input id="father_occupation" type="text" {...form.register('father_occupation')} />
            </div>
            <div className="form-field">
              <label htmlFor="mother_occupation">{t('patients:mother_occupation')}</label>
              <input id="mother_occupation" type="text" {...form.register('mother_occupation')} />
            </div>
          </div>
        </section>

        {errorMessage && (
          <div className="patient-form-error" role="alert">
            <Icon name="AlertTriangle" size="sm" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="patient-form-actions">
          {showCancel && (
            <Button type="button" variant="ghost" onClick={onCancel}>
              {t('common:cancel')}
            </Button>
          )}
          <Button
            type="submit"
            variant="primary"
            loading={submitting}
            startIcon={<Icon name="Save" size="sm" />}
          >
            {submitLabel || t('common:save')}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
