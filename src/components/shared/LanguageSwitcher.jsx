import { useTranslation } from 'react-i18next';
import i18n from '../../i18n';
import { useUiStore } from '../../stores/uiStore';
import Icon from './Icon';
import './LanguageSwitcher.css';

export default function LanguageSwitcher() {
  const { t } = useTranslation('common');
  const language = useUiStore((s) => s.language);
  const setLanguage = useUiStore((s) => s.setLanguage);

  const toggle = () => {
    const next = language === 'ar' ? 'en' : 'ar';
    setLanguage(next);
    i18n.changeLanguage(next);
  };

  return (
    <button type="button" className="lang-switcher" onClick={toggle} aria-label={t('language')}>
      <Icon name="Languages" size="sm" />
      <span>{language === 'ar' ? t('english') : t('arabic')}</span>
    </button>
  );
}
