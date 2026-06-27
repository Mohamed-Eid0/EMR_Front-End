import Icon from './Icon';
import './FlagBadge.css';

/* FlagBadge — investigation value with low/normal/high tone + tooltip.
   value, unit, min, max, flag: 'low' | 'normal' | 'high' | null */
export default function FlagBadge({ value, unit, min, max, flag }) {
  const tone = flag === 'low' ? 'info' : flag === 'high' ? 'danger' : 'normal';
  const iconName = flag === 'low' ? 'ArrowDown' : flag === 'high' ? 'ArrowUp' : 'Minus';

  const range = (min != null || max != null)
    ? `${min ?? '—'} … ${max ?? '—'}${unit ? ' ' + unit : ''}`
    : '';

  return (
    <span className={`flag-badge flag-${tone}`} title={range}>
      <span className="flag-value">
        <bdi>{value ?? '—'}</bdi>
        {unit && <span className="flag-unit"><bdi>{unit}</bdi></span>}
      </span>
      {flag && flag !== 'normal' && (
        <Icon name={iconName} size="xs" className="flag-icon" />
      )}
    </span>
  );
}
