import { useTranslation } from 'react-i18next';
import Icon from '../../../components/shared/Icon';
import './TemplatesTab.css';

export default function TemplatesTab() {
  const { t } = useTranslation('management');
  return (
    <div className="templates-placeholder">
      <div className="templates-icon"><Icon name="Construction" size="2xl" /></div>
      <h3>{t('templates_phase2_title')}</h3>
      <p>{t('templates_phase2_subtitle')}</p>
      <span className="templates-pill">
        <Icon name="Clock" size="xs" />
        {t('coming_soon')}
      </span>
    </div>
  );
}
