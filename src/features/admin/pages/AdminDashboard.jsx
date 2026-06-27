import DoctorDashboard from '../../dashboard/pages/DoctorDashboard';

/* Admin dashboard reuses the KPI-driven layout. Admin sees the same KPIs
   plus the management quick-link tile (visible because role=admin). */
export default function AdminDashboard() {
  return <DoctorDashboard />;
}
