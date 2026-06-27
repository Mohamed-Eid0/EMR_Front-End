import { useTranslation } from 'react-i18next';
import { useAuth } from '../../auth/useAuth';
import RoleScaffold from '../../../components/shared/RoleScaffold';

export default function AssistantDashboard() {
  const { t } = useTranslation(['common', 'enums', 'patients', 'appointments']);
  const { currentUser } = useAuth();
  return (
    <RoleScaffold
      title={t('common:nav.dashboard')}
      subtitle={`${t('enums:role.assistant')} · ${currentUser?.full_name || currentUser?.username || ''}`}
      quickLinks={[
        {
          to: '/assistant/appointments',
          title: t('appointments:today'),
          subtitle: t('appointments:list_subtitle'),
          icon: 'CalendarCheck',
        },
        {
          to: '/assistant/patients',
          title: t('patients:list_title'),
          subtitle: t('patients:title'),
          icon: 'UserRound',
        },
      ]}
    />
  );
}
