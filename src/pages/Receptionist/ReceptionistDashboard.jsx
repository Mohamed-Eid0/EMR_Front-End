import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePatient } from '../../context/PatientContext';
import { useToast } from '../../context/ToastContext';
import { format } from 'date-fns';
import AppointmentModal from '../../components/AppointmentModal';
import './ReceptionistDashboard.css';

const ReceptionistDashboard = () => {
    const { patients, refreshPatients } = usePatient();
    const { showToast } = useToast();
    const [showAppointmentModal, setShowAppointmentModal] = useState(false);
    const [stats, setStats] = useState({
        totalPatients: 0,
        todayAppointments: 0,
        recentPatients: [],
    });

    // ... (keep useEffects same) ...

    const handleAppointmentCreated = () => {
        refreshPatients();
        showToast('Appointment created successfully!', 'success');
    };

    // Note: useEffects are not shown in this replacement block, assuming they are preserved if I target correctly.
    // However, I need to be careful not to delete them if I replace the whole component body or parts of it.
    // The previous code had imports at the top.
    // I will use a smarter replacement strategy or replace the specific block.

    // Changing strategy: Replace the whole file content to be safe and clean, 
    // or modify imports and then the body.
    // Let's modify imports first then the body.


    useEffect(() => {
        refreshPatients();
    }, []);

    useEffect(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let count = 0;
        patients.forEach(patient => {
            patient.visits?.forEach(visit => {
                const visitDate = new Date(visit.date);
                visitDate.setHours(0, 0, 0, 0);
                if (visitDate.getTime() === today.getTime()) {
                    count++;
                }
            });
        });

        setStats({
            totalPatients: patients.length,
            todayAppointments: count,
            recentPatients: patients.slice(0, 10),
        });
    }, [patients]);

    return (
        <div className="receptionist-dashboard">
            <div className="page-header">
                <h1 className="page-title">Receptionist Dashboard</h1>
                <p className="page-subtitle">Manage patient registrations and appointments</p>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <Link to="/receptionist/patients" className="stat-card stat-card-clickable">
                    <div className="stat-label">Total Patients</div>
                    <div className="stat-value">{stats.totalPatients}</div>
                </Link>
                <Link to="/receptionist/appointments" className="stat-card stat-card-clickable">
                    <div className="stat-label">Today's Appointments</div>
                    <div className="stat-value">{stats.todayAppointments}</div>
                </Link>
            </div>

            {/* Quick Actions */}
            <div className="quick-actions card">
                <h3 className="card-title">Quick Actions</h3>
                <div className="action-buttons">
                    <Link to="/receptionist/register" className="action-btn">
                        <span className="action-icon">+</span>
                        <span className="action-label">New Patient Appointment</span>
                    </Link>
                    <button
                        className="action-btn secondary-action-btn"
                        onClick={() => setShowAppointmentModal(true)}
                    >
                        <span className="action-icon">📅</span>
                        <span className="action-label">Existing Patient Appointment</span>
                    </button>
                </div>
            </div>

            {/* Recent Patients */}
            <div className="card">
                <h3 className="card-title">Recent Patients</h3>
                {stats.recentPatients.length > 0 ? (
                    <div className="data-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Phone</th>
                                    <th>Last Visit</th>
                                    <th>Total Visits</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.recentPatients.map(patient => {
                                    const lastVisit = patient.visits?.[patient.visits.length - 1];
                                    return (
                                        <tr key={patient.id}>
                                            <td>{patient.name}</td>
                                            <td>{patient.phone}</td>
                                            <td>
                                                {lastVisit
                                                    ? format(new Date(lastVisit.date), 'MMM dd, yyyy')
                                                    : 'No visits'
                                                }
                                            </td>
                                            <td>{patient.visits?.length || 0}</td>
                                            <td>
                                                <Link
                                                    to={`/receptionist/patient/${patient.id}`}
                                                    className="link-button"
                                                >
                                                    View
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="empty-state-icon">📋</div>
                        <div className="empty-state-text">No patients registered yet</div>
                        <div className="empty-state-subtext">
                            Click "Register New Patient" to get started
                        </div>
                    </div>
                )}
            </div>

            <AppointmentModal
                isOpen={showAppointmentModal}
                onClose={() => setShowAppointmentModal(false)}
                onAppointmentCreated={handleAppointmentCreated}
            />
        </div>
    );
};

export default ReceptionistDashboard;
