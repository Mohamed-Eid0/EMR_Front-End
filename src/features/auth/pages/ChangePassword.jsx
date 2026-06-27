import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../useAuth';
import { authApi } from '../../../api/auth.api';
import { useAuthStore } from '../../../stores/authStore';
import Button from '../../../components/Button';
import { changePasswordSchema } from '../schemas/login.schema';
import { roleLanding } from '../../../routing/roleLanding';
import './Login.css';

export default function ChangePassword() {
  const { t } = useTranslation(['auth', 'common', 'validation']);
  const { role, refreshMe } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState(null);
  const setMustChange = useAuthStore((s) => s.setMustChangePassword);

  const form = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { old_password: '', new_password: '', confirm_password: '' },
  });

  const onSubmit = async (values) => {
    setServerError(null);
    try {
      await authApi.changeOwnPassword(values);
      setMustChange(false);
      await refreshMe();
      navigate(roleLanding(role), { replace: true });
    } catch (e) {
      setServerError(e?.message || t('validation:server.generic'));
    }
  };

  return (
    <div className="login-screen">
      <div className="login-bg" aria-hidden="true" />
      <div className="login-card">
        <div className="login-header">
          <h1 className="login-title">{t('auth:must_change_password_title')}</h1>
          <p className="login-subtitle">{t('auth:must_change_password_subtitle')}</p>
        </div>
        <form onSubmit={form.handleSubmit(onSubmit)} className="login-form" noValidate>
          <div className="form-field">
            <label htmlFor="old_password">{t('auth:current_password')}</label>
            <input id="old_password" type="password" {...form.register('old_password')} />
            {form.formState.errors.old_password && (
              <span className="form-error">
                {t(`validation:${form.formState.errors.old_password.message}`)}
              </span>
            )}
          </div>
          <div className="form-field">
            <label htmlFor="new_password">{t('auth:new_password')}</label>
            <input id="new_password" type="password" {...form.register('new_password')} />
            {form.formState.errors.new_password && (
              <span className="form-error">
                {t(`validation:${form.formState.errors.new_password.message}`, { min: 8 })}
              </span>
            )}
          </div>
          <div className="form-field">
            <label htmlFor="confirm_password">{t('auth:confirm_password')}</label>
            <input id="confirm_password" type="password" {...form.register('confirm_password')} />
            {form.formState.errors.confirm_password && (
              <span className="form-error">
                {t(`validation:${form.formState.errors.confirm_password.message}`)}
              </span>
            )}
          </div>
          {serverError && <div className="login-server-error" role="alert">{serverError}</div>}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={form.formState.isSubmitting}
          >
            {t('auth:change_password_submit')}
          </Button>
        </form>
      </div>
    </div>
  );

}
