import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';
import BranchSwitcher from './BranchSwitcher';
import LanguageSwitcher from './LanguageSwitcher';
import Icon from './Icon';
import './Header.css';

export default function Header({ onToggleSidebar, sidebarOpen }) {
  const { i18n, t } = useTranslation('common');
  const locale = i18n.language === 'ar' ? ar : enUS;
  const dateStr = format(new Date(), 'PPP', { locale });
  const timeStr = format(new Date(), 'p', { locale });

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <div className="app-header-left">
          {onToggleSidebar && (
            <button
              type="button"
              className="app-header-menu"
              onClick={onToggleSidebar}
              aria-label={t('toggle_menu', { defaultValue: 'Toggle menu' })}
              aria-expanded={!!sidebarOpen}
            >
              <Icon name={sidebarOpen ? 'X' : 'Menu'} size="md" />
            </button>
          )}
          <div className="header-date" dir="ltr" aria-label={t('app_name')}>
            <Icon name="Calendar" size="sm" />
            <span>{dateStr}</span>
            <span className="header-date-time tabular-nums">· {timeStr}</span>
          </div>
        </div>
        <div className="app-header-actions">
          <BranchSwitcher />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
