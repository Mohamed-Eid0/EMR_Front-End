import { useTranslation } from 'react-i18next';
import './StatusBadge.css';

const COLOR_BY_CODE = {
  pending: 'warning',
  confirmed: 'success',
  cancelled: 'danger',
  no_show: 'danger',
  scheduled: 'info',
  in_progress: 'info',
  completed: 'success',
  new_case: 'brand',
  follow_up: 'success',
  active: 'success',
  deactivated: 'danger',
  draft: 'neutral',
  open: 'info',
};

export default function StatusBadge({ namespace, code, className = '' }) {
  const { t } = useTranslation('enums');
  if (!code) return null;
  const label = t(`${namespace}.${code}`, { defaultValue: code });
  const tone = COLOR_BY_CODE[code] || 'neutral';
  return (
    <span className={`status-badge status-badge-${tone} ${className}`.trim()}>
      {label}
    </span>
  );
}
