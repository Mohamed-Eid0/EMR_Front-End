import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Tabs from '../../../components/shared/Tabs';
import Icon from '../../../components/shared/Icon';
import UsersList from '../../users/pages/UsersList';
import SettingsTab from '../tabs/SettingsTab';
import InvestigationsTab from '../tabs/InvestigationsTab';
import DiagnosesTab from '../tabs/DiagnosesTab';
import SymptomsTab from '../tabs/SymptomsTab';
import TreatmentsTab from '../tabs/TreatmentsTab';
import TemplatesTab from '../tabs/TemplatesTab';
import './Management.css';

export default function Management({ initialTab }) {
  const { t } = useTranslation(['management', 'common']);
  const [activeTab, setActiveTab] = useState(initialTab || 'users');

  const tabs = [
    { key: 'users',          label: t('management:tab_users'),          icon: 'Users' },
    { key: 'settings',       label: t('management:tab_settings'),       icon: 'SlidersHorizontal' },
    { key: 'investigations', label: t('management:tab_investigations'), icon: 'FlaskConical' },
    { key: 'diagnoses',      label: t('management:tab_diagnoses'),      icon: 'ClipboardList' },
    { key: 'symptoms',       label: t('management:tab_symptoms'),       icon: 'Stethoscope' },
    { key: 'treatments',     label: t('management:tab_treatments'),     icon: 'Pill' },
    { key: 'templates',      label: t('management:tab_templates'),      icon: 'FileText' },
  ];

  return (
    <div className="management-page">
      <header className="page-header">
        <div className="page-header-inner">
          <h1 className="page-title">{t('management:title')}</h1>
          <p className="page-subtitle">{t('management:subtitle')}</p>
        </div>
        <div className="management-badge">
          <Icon name="ShieldCheck" size="sm" />
          <span>{t('management:doctor_admin_only')}</span>
        </div>
      </header>

      <Tabs tabs={tabs} activeKey={activeTab} onChange={setActiveTab}>
        {(key) => {
          switch (key) {
            case 'users':          return <UsersList />;
            case 'settings':       return <SettingsTab />;
            case 'investigations': return <InvestigationsTab />;
            case 'diagnoses':      return <DiagnosesTab />;
            case 'symptoms':       return <SymptomsTab />;
            case 'treatments':     return <TreatmentsTab />;
            case 'templates':      return <TemplatesTab />;
            default: return null;
          }
        }}
      </Tabs>
    </div>
  );
}
