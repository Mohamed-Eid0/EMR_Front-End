import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePatient } from '../../context/PatientContext';
import { useAuth } from '../../context/AuthContext';
import { format } from 'date-fns';
import CircularProgress from '../../components/CircularProgress';
import './DoctorDashboardHome.css';

const DoctorDashboardHome = () => {
    const { patients } = usePatient();
    const { currentUser } = useAuth();
    const [stats, setStats] = useState({
        totalPatients: 0,
        todayAppointments: 0,
        tomorrowAppointments: 0,
        totalPaymentToday: 0,
        completedToday: 0,
        incompleteToday: 0,
    });

    useEffect(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        let todayCount = 0;
        let tomorrowCount = 0;
        let totalPayment = 0;
        let completedCount = 0;

        patients.forEach((patient) => {
            patient.visits?.forEach((visit) => {
                const visitDate = new Date(visit.date);
                visitDate.setHours(0, 0, 0, 0);

                if (visitDate.getTime() === today.getTime()) {
                    todayCount++;
                    if (visit.completed) {
                        completedCount++;
                    }
                    if (visit.payment) {
                        const amount = parseFloat(visit.payment);
                        if (!isNaN(amount)) {
                            totalPayment += amount;
                        }
                    }
                }

                if (visitDate.getTime() === tomorrow.getTime()) {
                    tomorrowCount++;
                }
            });
        });

        setStats({
            totalPatients: patients.length,
            todayAppointments: todayCount,
            tomorrowAppointments: tomorrowCount,
            totalPaymentToday: totalPayment,
            completedToday: completedCount,
            incompleteToday: todayCount - completedCount,
        });
    }, [patients]);

    return (
        <div className="doctor-dashboard-home">
            <div className="page-header">
                <h1 className="page-title">Clinical Dashboard</h1>
                <p className="page-subtitle">
                    {format(new Date(), 'EEEE, MMMM dd, yyyy')}
                </p>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                <Link to="/doctor/patients" className="stat-card stat-card-clickable">
                    <div className="stat-icon">👥</div>
                    <div className="stat-content">
                        <div className="stat-label">Total Patients</div>
                        <div className="stat-value">{stats.totalPatients}</div>
                    </div>
                </Link>

                <Link to="/doctor/appointments" className="stat-card stat-card-clickable">
                    <div className="stat-icon">📅</div>
                    <div className="stat-content">
                        <div className="stat-label">Today's Appointments</div>
                        <div className="stat-value">{stats.todayAppointments}</div>
                    </div>
                </Link>



                {currentUser?.role !== 'assistant' && (
                    <div className="stat-card">
                        <div className="stat-icon">💰</div>
                        <div className="stat-content">
                            <div className="stat-label">Total Payment Today</div>
                            <div className="stat-value payment-value">
                                ${stats.totalPaymentToday.toFixed(2)}
                            </div>
                        </div>
                    </div>
                )}

                <div className="stat-card">
                    <div className="stat-icon">📆</div>
                    <div className="stat-content">
                        <div className="stat-label">Tomorrow's Appointments</div>
                        <div className="stat-value">{stats.tomorrowAppointments}</div>
                    </div>
                </div>
            </div>

            {/* Appointment Completion Chart */}
            <div className="card chart-card">
                <h3 className="card-title">Today's Appointment Progress</h3>
                <div className="chart-container">
                    {stats.todayAppointments > 0 ? (
                        <CircularProgress
                            completed={stats.completedToday}
                            total={stats.todayAppointments}
                            size={220}
                            strokeWidth={25}
                        />
                    ) : (
                        <div className="empty-chart">
                            <div className="empty-chart-icon">📅</div>
                            <div className="empty-chart-text">No appointments today</div>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="quick-actions card">
                <h3 className="card-title">Quick Actions</h3>
                <div className="action-buttons">
                    <Link to="/doctor/patients" className="action-btn">
                        <span className="action-icon">👥</span>
                        <span className="action-label">View All Patients</span>
                    </Link>
                    <Link to="/doctor/appointments" className="action-btn">
                        <span className="action-icon">📋</span>
                        <span className="action-label">Today's Appointments</span>
                    </Link>
                </div>
            </div>
        </div >
    );
};

export default DoctorDashboardHome;
