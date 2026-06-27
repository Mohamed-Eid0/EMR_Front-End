import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import Button from '../../../components/Button';
import Icon from '../../../components/shared/Icon';
import './UserForm.css';

const ROLES = ['admin', 'doctor', 'receptionist', 'assistant', 'data_entry'];

const baseSchema = z.object({
  username: z.string().min(3, 'min_3'),
  full_name: z.string().min(1, 'required'),
  role: z.enum(ROLES),
  branch: z.string().optional().nullable(),
  email: z.string().email('email').or(z.literal('')).optional(),
  preferred_language: z.enum(['ar', 'en']).default('ar'),
});

const createSchema = baseSchema.extend({
  password: z.string().min(8, 'min_8'),
});

const editSchema = baseSchema.extend({
  password: z.string().min(8, 'min_8').or(z.literal('')).optional(),
});

const branchRequiredRoles = new Set(['receptionist', 'assistant']);

export default function UserForm({ defaultValues, branches = [], mode = 'create', onSubmit, onCancel, submitting }) {
  const { t, i18n } = useTranslation(['users', 'common', 'enums', 'validation']);
  const schema = mode === 'create' ? createSchema : editSchema;
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      username: '',
      full_name: '',
      role: 'receptionist',
      branch: '',
      email: '',
      preferred_language: 'ar',
      password: '',
      ...defaultValues,
    },
  });

  const role = form.watch('role');
  const requiresBranch = branchRequiredRoles.has(role);

  const handle = (values) => {
    const payload = { ...values };
    if (!requiresBranch && !payload.branch) delete payload.branch;
    if (mode === 'edit' && !payload.password) delete payload.password;
    onSubmit(payload);
  };

  return (
    <form className="user-form" onSubmit={form.handleSubmit(handle)}>
      <div className="user-form-grid">
        <Field
          label={t('users:username')}
          icon="User"
          error={form.formState.errors.username}
          tFn={t}
          {...form.register('username')}
          disabled={mode === 'edit'}
        />
        <Field
          label={t('users:full_name')}
          icon="UserCircle2"
          error={form.formState.errors.full_name}
          tFn={t}
          {...form.register('full_name')}
        />
        <SelectField
          label={t('users:role')}
          icon="Shield"
          error={form.formState.errors.role}
          tFn={t}
          options={ROLES.map((r) => ({ value: r, label: t(`enums:role.${r}`) }))}
          {...form.register('role')}
        />
        <SelectField
          label={t('users:branch')}
          icon="Building2"
          error={form.formState.errors.branch}
          tFn={t}
          disabled={!requiresBranch}
          options={[
            { value: '', label: requiresBranch ? t('common:select') : t('users:branch_not_required') },
            ...branches.map((b) => ({
              value: b.code,
              label: i18n.language === 'ar' ? (b.name_ar || b.name_en) : (b.name_en || b.name_ar),
            })),
          ]}
          {...form.register('branch')}
        />
        <Field
          label={t('users:email')}
          icon="Mail"
          type="email"
          error={form.formState.errors.email}
          tFn={t}
          {...form.register('email')}
        />
        <SelectField
          label={t('users:preferred_language')}
          icon="Languages"
          error={form.formState.errors.preferred_language}
          tFn={t}
          options={[
            { value: 'ar', label: t('common:arabic') },
            { value: 'en', label: t('common:english') },
          ]}
          {...form.register('preferred_language')}
        />
        <Field
          label={mode === 'create' ? t('users:password') : t('users:password_optional')}
          icon="Lock"
          type="password"
          error={form.formState.errors.password}
          tFn={t}
          placeholder={mode === 'edit' ? t('users:leave_blank_to_keep') : ''}
          {...form.register('password')}
        />
      </div>

      <div className="user-form-actions">
        <Button type="button" variant="ghost" onClick={onCancel}>{t('common:cancel')}</Button>
        <Button
          type="submit"
          variant="primary"
          loading={submitting}
          startIcon={<Icon name="Save" size="sm" />}
        >
          {mode === 'create' ? t('common:create') : t('common:save')}
        </Button>
      </div>
    </form>
  );
}

const Field = ({ label, icon, error, tFn, ...rest }) => (
  <label className="user-field">
    <span><Icon name={icon} size="xs" /> {label}</span>
    <input {...rest} />
    {error && (
      <span className="form-error">
        <Icon name="AlertCircle" size="xs" />
        {tFn(`validation:${error.message}`, { defaultValue: error.message })}
      </span>
    )}
  </label>
);

const SelectField = ({ label, icon, error, options, tFn, disabled, ...rest }) => (
  <label className={`user-field ${disabled ? 'is-disabled' : ''}`}>
    <span><Icon name={icon} size="xs" /> {label}</span>
    <select {...rest} disabled={disabled}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
    {error && (
      <span className="form-error">
        <Icon name="AlertCircle" size="xs" />
        {tFn(`validation:${error.message}`, { defaultValue: error.message })}
      </span>
    )}
  </label>
);
