import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../features/auth/useAuth';
import Icon from './Icon';
import './Sidebar.css';

/* Sidebar — nav items filtered by role. Each item carries a Lucide icon name
   for visual scannability; labels come from i18n. */
const NAV_BY_ROLE = {
  admin: [
    { path: '/admin', labelKey: 'common:nav.dashboard', icon: 'LayoutDashboard' },
    { path: '/admin/users', labelKey: 'common:nav.users', icon: 'Users' },
    { path: '/reception/patients', labelKey: 'common:nav.patients', icon: 'UserRound' },
    { path: '/reception/reservations', labelKey: 'common:nav.reservations', icon: 'CalendarClock' },
    { path: '/reception/appointments', labelKey: 'common:nav.appointments', icon: 'CalendarDays' },
    { path: '/management', labelKey: 'common:nav.management', icon: 'SlidersHorizontal' },
  ],
  doctor: [
    { path: '/doctor', labelKey: 'common:nav.dashboard', icon: 'LayoutDashboard' },
    { path: '/doctor/patients', labelKey: 'common:nav.patients', icon: 'UserRound' },
    { path: '/doctor/appointments', labelKey: 'common:nav.appointments', icon: 'CalendarDays' },
    { path: '/management', labelKey: 'common:nav.management', icon: 'SlidersHorizontal' },
  ],
  receptionist: [
    { path: '/reception', labelKey: 'common:nav.dashboard', icon: 'LayoutDashboard' },
    { path: '/reception/patients', labelKey: 'common:nav.patients', icon: 'UserRound' },
    { path: '/reception/reservations', labelKey: 'common:nav.reservations', icon: 'CalendarClock' },
    { path: '/reception/appointments', labelKey: 'common:nav.appointments', icon: 'CalendarDays' },
  ],
  assistant: [
    { path: '/assistant', labelKey: 'common:nav.dashboard', icon: 'LayoutDashboard' },
    { path: '/assistant/patients', labelKey: 'common:nav.patients', icon: 'UserRound' },
    { path: '/assistant/appointments', labelKey: 'common:nav.appointments', icon: 'CalendarDays' },
  ],
  data_entry: [
    { path: '/data-entry', labelKey: 'common:nav.data_entry', icon: 'PenSquare' },
  ],
};

export default function Sidebar({ onLinkClick }) {
  const { t } = useTranslation(['common', 'enums']);
  const { currentUser, role, logout } = useAuth();
  const links = NAV_BY_ROLE[role] || [];
  const displayName = currentUser?.full_name || currentUser?.username || '—';
  const initial = displayName.trim().charAt(0).toUpperCase();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-mark" aria-hidden>
          <Icon name="Activity" size="lg" strokeWidth={2.25} />
        </div>
        <div className="sidebar-brand-text">
          <span className="sidebar-brand-title">{t('common:app_name')}</span>
          {role && (
            <span className="sidebar-brand-role">{t(`enums:role.${role}`)}</span>
          )}
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="Primary">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end
            onClick={onLinkClick}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <Icon name={link.icon} size="md" className="sidebar-link-icon" />
            <span className="sidebar-link-label">{t(link.labelKey)}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">{initial}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{displayName}</div>
            <div className="sidebar-user-role">{role ? t(`enums:role.${role}`) : ''}</div>
          </div>
        </div>
        <button type="button" className="sidebar-logout" onClick={logout}>
          <Icon name="LogOut" size="sm" className="icon-directional" />
          <span>{t('common:logout')}</span>
        </button>
      </div>
    </aside>
  );
}
