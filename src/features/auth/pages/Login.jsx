import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../useAuth';
import { useUiStore } from '../../../stores/uiStore';
import i18n from '../../../i18n';
import Button from '../../../components/Button';
import Icon from '../../../components/shared/Icon';
import { loginSchema } from '../schemas/login.schema';
import { roleLanding } from '../../../routing/roleLanding';
import './Login.css';

export default function Login() {
  const { t } = useTranslation(['auth', 'common', 'validation']);
  const { isAuthenticated, role, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const language = useUiStore((s) => s.language);
  const setLanguage = useUiStore((s) => s.setLanguage);

  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  if (isAuthenticated) {
    const params = new URLSearchParams(location.search);
    const next = params.get('next');
    return <Navigate to={next || roleLanding(role)} replace />;
  }

  const onSubmit = async (values) => {
    setServerError(null);
    try {
      const user = await login(values);
      const params = new URLSearchParams(location.search);
      const next = params.get('next');
      navigate(next || roleLanding(user?.role), { replace: true });
    } catch (e) {
      if (e?.status === 401 || e?.code === 'invalid_credentials') {
        setServerError(t('auth:errors.invalid_credentials'));
      } else if (e?.status === 403) {
        setServerError(t('auth:errors.account_deactivated'));
      } else if (e?.type === 'network') {
        setServerError(t('validation:server.network'));
      } else {
        setServerError(e?.message || t('auth:errors.generic'));
      }
    }
  };

  const toggleLanguage = () => {
    const next = language === 'ar' ? 'en' : 'ar';
    setLanguage(next);
    i18n.changeLanguage(next);
  };

  const submitting = form.formState.isSubmitting;

  return (
    <div className="login-screen">
      <div className="login-bg" aria-hidden />
      <div className="login-card slide-up">
        <button
          type="button"
          className="login-lang-toggle"
          onClick={toggleLanguage}
          aria-label={t('common:language')}
        >
          <Icon name="Languages" size="sm" />
          <span>{language === 'ar' ? t('common:english') : t('common:arabic')}</span>
        </button>

        <div className="login-brand">
          <div className="login-brand-mark" aria-hidden>
            <Icon name="Activity" size="xl" strokeWidth={2.25} />
          </div>
          <h1 className="login-title">{t('common:app_name')}</h1>
          <p className="login-subtitle">{t('auth:sign_in_subtitle')}</p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="login-form" noValidate>
          <div className="form-field">
            <label htmlFor="username">{t('auth:username_label')}</label>
            <div className="login-input-wrap">
              <Icon name="User" size="sm" className="login-input-icon" />
              <input
                id="username"
                type="text"
                autoComplete="username"
                placeholder={t('auth:username_placeholder')}
                {...form.register('username')}
              />
            </div>
            {form.formState.errors.username && (
              <span className="form-error">
                <Icon name="AlertCircle" size="xs" />
                {t(`validation:${form.formState.errors.username.message}`)}
              </span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="password">{t('auth:password_label')}</label>
            <div className="login-input-wrap">
              <Icon name="Lock" size="sm" className="login-input-icon" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder={t('auth:password_placeholder')}
                {...form.register('password')}
              />
              <button
                type="button"
                className="login-input-toggle"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? t('auth:password_label') : t('auth:password_label')}
              >
                <Icon name={showPassword ? 'EyeOff' : 'Eye'} size="sm" />
              </button>
            </div>
            {form.formState.errors.password && (
              <span className="form-error">
                <Icon name="AlertCircle" size="xs" />
                {t(`validation:${form.formState.errors.password.message}`)}
              </span>
            )}
          </div>

          {serverError && (
            <div className="login-server-error" role="alert">
              <Icon name="AlertTriangle" size="sm" />
              <span>{serverError}</span>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={submitting}
            endIcon={<Icon name="ArrowRight" size="sm" className="icon-directional" />}
          >
            {submitting ? t('auth:submitting') : t('auth:submit')}
          </Button>
        </form>
      </div>
    </div>
  );
}
