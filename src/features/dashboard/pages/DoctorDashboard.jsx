import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/shared/Icon';
import { useAuth } from '../../auth/useAuth';
import { useDashboardKpis } from '../hooks';
import { useUiStore } from '../../../stores/uiStore';
import './DoctorDashboard.css';

export default function DoctorDashboard() {
  const { t, i18n } = useTranslation(['dashboard', 'common', 'enums', 'patients', 'appointments']);
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const activeBranch = useUiStore((s) => s.activeBranch);
  const { data: kpis, isLoading, isError } = useDashboardKpis();
  const lang = i18n.language;

  const cards = [
    {
      key: 'total_patients',
      label: t('dashboard:total_patients'),
      value: kpis?.total_patients ?? 0,
      icon: 'Users',
      tone: 'brand',
      onClick: () => navigate('/doctor/patients'),
    },
    {
      key: 'today_appointments',
      label: t('dashboard:today_appointments'),
      value: kpis?.today_appointments ?? 0,
      icon: 'CalendarCheck',
      tone: 'success',
      onClick: () => navigate('/doctor/appointments'),
    },
    {
      key: 'tomorrow_appointments',
      label: t('dashboard:tomorrow_appointments'),
      value: kpis?.tomorrow_appointments ?? 0,
      icon: 'CalendarPlus',
      tone: 'info',
      onClick: () => navigate('/doctor/appointments?all_dates=true'),
    },
    {
      key: 'old_patients',
      label: t('dashboard:old_patients'),
      value: kpis?.old_patients ?? 0,
      icon: 'History',
      tone: 'warning',
      onClick: () => navigate('/doctor/patients?patient_type=old'),
    },
    {
      key: 'new_patients',
      label: t('dashboard:new_patients'),
      value: kpis?.new_patients ?? 0,
      icon: 'UserPlus',
      tone: 'brand',
      onClick: () => navigate('/doctor/patients?patient_type=new'),
    },
  ];

  return (
    <div className="doc-dash">
      <header className="page-header">
        <div className="page-header-inner">
          <h1 className="page-title">{t('common:nav.dashboard')}</h1>
          <p className="page-subtitle">
            {currentUser?.full_name || currentUser?.username || ''} · {t('enums:role.doctor')}
          </p>
        </div>
        <div className="doc-dash-branch-pill">
          <Icon name="Building2" size="sm" />
          <span>{activeBranch || t('common:all_branches')}</span>
        </div>
      </header>

      {isError ? (
        <div className="card empty-state">
          <div className="empty-state-icon"><Icon name="ServerCrash" size="lg" /></div>
          <div className="empty-state-text">{t('common:error_loading')}</div>
        </div>
      ) : (
        <section className="doc-dash-grid">
          {cards.map((c) => (
            <button
              key={c.key}
              type="button"
              className={`doc-dash-card tone-${c.tone}`}
              onClick={c.onClick}
            >
              <div className="doc-dash-card-icon" aria-hidden>
                <Icon name={c.icon} size="lg" />
              </div>
              <div className="doc-dash-card-body">
                <div className="doc-dash-card-label">{c.label}</div>
                <div className="doc-dash-card-value">
                  {isLoading ? (
                    <span className="doc-dash-card-skel" />
                  ) : (
                    <bdi>{c.value.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')}</bdi>
                  )}
                </div>
              </div>
              <Icon
                name="ChevronRight"
                size="sm"
                className="doc-dash-card-arrow icon-directional"
              />
            </button>
          ))}
        </section>
      )}

      <section className="doc-dash-shortcuts">
        <h2 className="doc-dash-shortcuts-title">
          <Icon name="LayoutGrid" size="sm" />
          {t('dashboard:quick_actions')}
        </h2>
        <div className="doc-dash-shortcut-grid">
          <ShortcutTile
            to="/doctor/patients"
            icon="UserRound"
            title={t('patients:list_title')}
            subtitle={t('patients:title')}
          />
          <ShortcutTile
            to="/doctor/appointments"
            icon="CalendarDays"
            title={t('appointments:today')}
            subtitle={t('appointments:title')}
          />
          <ShortcutTile
            to="/management"
            icon="Settings2"
            title={t('common:nav.management')}
            subtitle={t('dashboard:management_subtitle')}
          />
        </div>
      </section>

      {kpis?.old_patient_min_visits && (
        <p className="doc-dash-footnote">
          <Icon name="Info" size="xs" />
          {t('dashboard:old_threshold_footnote', { count: kpis.old_patient_min_visits })}
        </p>
      )}
    </div>
  );
}

function ShortcutTile({ to, icon, title, subtitle }) {
  const navigate = useNavigate();
  return (
    <button type="button" className="doc-dash-shortcut" onClick={() => navigate(to)}>
      <div className="doc-dash-shortcut-icon"><Icon name={icon} size="md" /></div>
      <div className="doc-dash-shortcut-body">
        <div className="doc-dash-shortcut-title">{title}</div>
        {subtitle && <div className="doc-dash-shortcut-sub">{subtitle}</div>}
      </div>
      <Icon name="ChevronRight" size="sm" className="icon-directional doc-dash-shortcut-arrow" />
    </button>
  );
}
