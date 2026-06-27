import Icon from '../../../components/shared/Icon';
import './SectionCard.css';

/* SectionCard — section frame for a tab.
   Props: { title, subtitle, icon, action, children, tone? } */
export default function SectionCard({
  title,
  subtitle,
  icon,
  action,
  children,
  tone = 'default',
  className = '',
}) {
  return (
    <section className={`sec-card sec-card-${tone} ${className}`}>
      <header className="sec-card-head">
        <div className="sec-card-head-left">
          {icon && (
            <span className="sec-card-icon" aria-hidden>
              <Icon name={icon} size="md" />
            </span>
          )}
          <div>
            <h3 className="sec-card-title">{title}</h3>
            {subtitle && <p className="sec-card-subtitle">{subtitle}</p>}
          </div>
        </div>
        {action && <div className="sec-card-actions">{action}</div>}
      </header>
      <div className="sec-card-body">{children}</div>
    </section>
  );
}
