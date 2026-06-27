import { useTranslation } from 'react-i18next';
import { useAuth } from '../../auth/useAuth';
import RoleScaffold from '../../../components/shared/RoleScaffold';

export default function ReceptionDashboard() {
  const { t } = useTranslation(['common', 'enums', 'patients', 'reservations', 'appointments']);
  const { currentUser } = useAuth();

  return (
    <RoleScaffold
      title={t('common:nav.dashboard')}
      subtitle={`${t('enums:role.receptionist')} · ${currentUser?.full_name || currentUser?.username || ''}`}
      quickLinks={[
        { to: '/reception/patients/new', title: t('patients:register_title'), subtitle: t('patients:title'), icon: 'UserPlus' },
        { to: '/reception/reservations/new', title: t('reservations:new'), subtitle: t('reservations:title'), icon: 'CalendarPlus' },
        { to: '/reception/appointments', title: t('appointments:today'), subtitle: t('appointments:title'), icon: 'CalendarCheck' },
        { to: '/reception/patients', title: t('patients:list_title'), subtitle: t('patients:title'), icon: 'Users' },
      ]}
    />
  );
}
