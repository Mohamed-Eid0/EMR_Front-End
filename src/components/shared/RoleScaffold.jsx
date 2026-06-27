import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useUiStore } from '../../stores/uiStore';
import Icon from './Icon';
import './RoleScaffold.css';

/* Generic landing scaffold used until full role dashboards land.
   Renders a header + KPI strip + quick links — verifies that auth, branch
   scope, language switch are wired end-to-end. */
export default function RoleScaffold({ title, subtitle, quickLinks = [], stats = [] }) {
  const { t } = useTranslation('common');
  const activeBranch = useUiStore((s) => s.activeBranch);

  return (
    <div className="role-scaffold">
      <header className="page-header">
        <div className="page-header-inner">
          <h1 className="page-title">{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
      </header>

      <section className="kpi-grid">
        <div className="kpi-card kpi-card-brand">
          <div className="kpi-card-icon"><Icon name="Building2" size="md" /></div>
          <div className="kpi-card-body">
            <span className="kpi-card-label">{t('branch')}</span>
            <span className="kpi-card-value ltr-isolate">
              {activeBranch || t('all_branches')}
            </span>
          </div>
        </div>
        {stats.map((s) => (
          <div key={s.label} className="kpi-card">
            <div className="kpi-card-icon"><Icon name={s.icon || 'Activity'} size="md" /></div>
            <div className="kpi-card-body">
              <span className="kpi-card-label">{s.label}</span>
              <span className="kpi-card-value">{s.value ?? '—'}</span>
            </div>
          </div>
        ))}
      </section>

      {quickLinks.length > 0 && (
        <section className="role-scaffold-shortcuts">
          <h2 className="role-scaffold-shortcuts-title">{t('actions')}</h2>
          <div className="role-shortcut-grid">
            {quickLinks.map((q) => (
              <Link key={q.to} to={q.to} className="role-shortcut">
                <div className="role-shortcut-icon">
                  <Icon name={q.icon || 'ArrowRight'} size="md" />
                </div>
                <div className="role-shortcut-body">
                  <div className="role-shortcut-title">{q.title}</div>
                  {q.subtitle && <div className="role-shortcut-subtitle">{q.subtitle}</div>}
                </div>
                <Icon name="ChevronRight" size="sm" className="icon-directional role-shortcut-chevron" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
