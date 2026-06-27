import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../routing/ProtectedRoute';
import RoleHome from '../routing/RoleHome';
import AppLayout from '../components/shared/AppLayout';
import Login from '../features/auth/pages/Login';
import ChangePassword from '../features/auth/pages/ChangePassword';

import AdminDashboard from '../features/admin/pages/AdminDashboard';
import DoctorDashboard from '../features/dashboard/pages/DoctorDashboard';
import ReceptionDashboard from '../features/reception/pages/ReceptionDashboard';
import AssistantDashboard from '../features/assistant/pages/AssistantDashboard';
import DataEntryDashboard from '../features/data_entry/pages/DataEntryDashboard';

import PatientList from '../features/patients/pages/PatientList';
import PatientRegistration from '../features/patients/pages/PatientRegistration';
import PatientDetails from '../features/patients/pages/PatientDetails';

import ReservationQueue from '../features/reservations/pages/ReservationQueue';
import NewReservation from '../features/reservations/pages/NewReservation';

import AppointmentList from '../features/appointments/pages/AppointmentList';
import FollowUpWorkspace from '../features/clinical/pages/FollowUpWorkspace';
import Management from '../features/management/pages/Management';
import UsersList from '../features/users/pages/UsersList';
import DataEntryPatient from '../features/data_entry/pages/DataEntryPatient';

const Authed = ({ roles, children }) => (
  <ProtectedRoute allowedRoles={roles}>
    <AppLayout>{children}</AppLayout>
  </ProtectedRoute>
);

const SHARED_ROLES = ['receptionist', 'admin', 'doctor'];
const RECEPTION_ROLES = ['receptionist', 'admin'];

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/change-password"
        element={
          <ProtectedRoute requirePasswordChange={false}>
            <ChangePassword />
          </ProtectedRoute>
        }
      />

      {/* Role landings */}
      <Route path="/admin" element={<Authed roles={['admin']}><AdminDashboard /></Authed>} />
      <Route path="/doctor" element={<Authed roles={['doctor', 'admin']}><DoctorDashboard /></Authed>} />
      <Route path="/reception" element={<Authed roles={['receptionist', 'admin']}><ReceptionDashboard /></Authed>} />
      <Route path="/assistant" element={<Authed roles={['assistant']}><AssistantDashboard /></Authed>} />
      <Route path="/data-entry" element={<Authed roles={['data_entry', 'admin']}><DataEntryDashboard /></Authed>} />
      <Route path="/data-entry/patients/:id" element={<Authed roles={['data_entry', 'admin']}><DataEntryPatient /></Authed>} />

      {/* Patients (shared list/detail, RBAC narrows the row content) */}
      <Route path="/reception/patients" element={<Authed roles={SHARED_ROLES}><PatientList /></Authed>} />
      <Route path="/reception/patients/new" element={<Authed roles={RECEPTION_ROLES}><PatientRegistration /></Authed>} />
      <Route path="/reception/patients/:id" element={<Authed roles={SHARED_ROLES}><PatientDetails /></Authed>} />

      {/* Doctor variants — reuse the same components, doctor sees patient_type column */}
      <Route path="/doctor/patients" element={<Authed roles={['doctor', 'admin']}><PatientList /></Authed>} />
      <Route path="/doctor/patients/:id" element={<Authed roles={['doctor', 'admin', 'assistant']}><PatientDetails /></Authed>} />
      <Route path="/assistant/patients" element={<Authed roles={['assistant']}><PatientList /></Authed>} />
      <Route path="/assistant/patients/:id" element={<Authed roles={['assistant']}><PatientDetails /></Authed>} />

      {/* Reservations — receptionist + admin only */}
      <Route path="/reception/reservations" element={<Authed roles={RECEPTION_ROLES}><ReservationQueue /></Authed>} />
      <Route path="/reception/reservations/new" element={<Authed roles={RECEPTION_ROLES}><NewReservation /></Authed>} />

      {/* Appointments */}
      <Route path="/reception/appointments" element={<Authed roles={RECEPTION_ROLES}><AppointmentList defaultMode="today" forRole="reception" /></Authed>} />
      <Route path="/doctor/appointments" element={<Authed roles={['doctor', 'admin']}><AppointmentList defaultMode="today" forRole="doctor" /></Authed>} />
      <Route path="/assistant/appointments" element={<Authed roles={['assistant']}><AppointmentList defaultMode="today" forRole="assistant" /></Authed>} />

      {/* Management — doctor + admin */}
      <Route path="/management" element={<Authed roles={['doctor', 'admin']}><Management /></Authed>} />
      <Route path="/management/users" element={<Authed roles={['doctor', 'admin']}><Management initialTab="users" /></Authed>} />
      <Route path="/management/settings" element={<Authed roles={['doctor', 'admin']}><Management initialTab="settings" /></Authed>} />
      <Route path="/management/investigations" element={<Authed roles={['doctor', 'admin']}><Management initialTab="investigations" /></Authed>} />
      <Route path="/management/diagnoses" element={<Authed roles={['doctor', 'admin']}><Management initialTab="diagnoses" /></Authed>} />
      <Route path="/management/symptoms" element={<Authed roles={['doctor', 'admin']}><Management initialTab="symptoms" /></Authed>} />
      <Route path="/management/treatments" element={<Authed roles={['doctor', 'admin']}><Management initialTab="treatments" /></Authed>} />

      {/* Admin-only users alias */}
      <Route path="/admin/users" element={<Authed roles={['admin', 'doctor']}><UsersList /></Authed>} />

      {/* Clinical workspace — doctor + assistant (admin can view via either path) */}
      <Route
        path="/doctor/follow-ups/:id"
        element={<Authed roles={['doctor', 'admin']}><FollowUpWorkspace /></Authed>}
      />
      <Route
        path="/assistant/follow-ups/:id"
        element={<Authed roles={['assistant', 'admin']}><FollowUpWorkspace /></Authed>}
      />
      <Route
        path="/doctor/treatment/:id"
        element={<Authed roles={['doctor', 'admin']}><FollowUpWorkspace initialTab="treatment" /></Authed>}
      />

      {/* Catch-all */}
      <Route path="/" element={<RoleHome />} />
      <Route path="*" element={<RoleHome />} />
    </Routes>
  );
}
