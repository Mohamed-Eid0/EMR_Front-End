import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/Button';
import Icon from '../../../components/shared/Icon';
import './SetPasswordForm.css';

export default function SetPasswordForm({ onSubmit, onCancel, submitting }) {
  const { t } = useTranslation(['users', 'common']);
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [mustChange, setMustChange] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const tooShort = newPassword.length > 0 && newPassword.length < 8;
  const mismatch = confirm.length > 0 && newPassword !== confirm;
  const canSubmit = newPassword.length >= 8 && newPassword === confirm;

  const handle = (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    onSubmit({ new_password: newPassword, must_change_password: mustChange });
  };

  return (
    <form className="setpwd-form" onSubmit={handle}>
      <label className="setpwd-field">
        <span><Icon name="Lock" size="xs" /> {t('users:new_password')}</span>
        <div className="setpwd-input">
          <input
            type={showPassword ? 'text' : 'password'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={t('users:toggle_password')}
          >
            <Icon name={showPassword ? 'EyeOff' : 'Eye'} size="sm" />
          </button>
        </div>
        {tooShort && (
          <span className="form-error">
            <Icon name="AlertCircle" size="xs" />
            {t('users:password_min_8')}
          </span>
        )}
      </label>
      <label className="setpwd-field">
        <span><Icon name="CheckCircle2" size="xs" /> {t('users:confirm_password')}</span>
        <input
          type={showPassword ? 'text' : 'password'}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
          required
        />
        {mismatch && (
          <span className="form-error">
            <Icon name="AlertCircle" size="xs" />
            {t('users:passwords_must_match')}
          </span>
        )}
      </label>
      <label className="setpwd-toggle">
        <input
          type="checkbox"
          checked={mustChange}
          onChange={(e) => setMustChange(e.target.checked)}
        />
        <span>{t('users:require_change_on_login')}</span>
      </label>
      <div className="setpwd-actions">
        <Button type="button" variant="ghost" onClick={onCancel}>{t('common:cancel')}</Button>
        <Button
          type="submit"
          variant="primary"
          loading={submitting}
          startIcon={<Icon name="KeyRound" size="sm" />}
          disabled={!canSubmit}
        >
          {t('users:set_password')}
        </Button>
      </div>
    </form>
  );
}
