import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatient } from '../../context/PatientContext';
import { useAuth } from '../../context/AuthContext';
import { storageService } from '../../services/storageService';
import { format } from 'date-fns';
import Button from '../../components/Button';
import './DoctorAppointments.css';

const DoctorAppointments = () => {
    const navigate = useNavigate();
    const { patients, selectPatient, selectVisit, refreshPatients } = usePatient();
    const { currentUser } = useAuth();
    // Derived state for appointments
    const [appointments, setAppointments] = useState([]);

    useEffect(() => {
        refreshPatients();
    }, []);

    useEffect(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const appts = [];
        patients.forEach((patient) => {
            patient.visits?.forEach((visit) => {
                const visitDate = new Date(visit.date);
                visitDate.setHours(0, 0, 0, 0);
                if (visitDate.getTime() === today.getTime()) {
                    appts.push({
                        patient,
                        visit,
                        id: `${patient.id}-${visit.id}`,
                    });
                }
            });
        });

        setAppointments(appts);
    }, [patients]);

    // Sort: incomplete first, then completed; within each group order by createdAt asc (first come, first served)
    const sortedAppointments = [...appointments].sort((a, b) => {
        const aCompleted = !!a.visit.completed;
        const bCompleted = !!b.visit.completed;
        if (aCompleted !== bCompleted) return aCompleted ? 1 : -1;
        return new Date(a.visit.confirmed_at) - new Date(b.visit.confirmed_at);
    });

    const calculateAge = (dateOfBirth) => {
        if (!dateOfBirth) return 'N/A';
        const today = new Date();
        const birthDate = new Date(dateOfBirth);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    const handleViewDetails = (appointment) => {
        selectPatient(appointment.patient.id);
        selectVisit(appointment.visit.id);
        navigate('/doctor');
    };

    const handleToggleComplete = (patientId, visitId) => {
        storageService.toggleVisitCompletion(patientId, visitId);
        // Force refresh to update UI based on new storage state
        if (refreshPatients) refreshPatients();
    };

    const completedCount = appointments.filter(a => a.visit.completed).length;

    return (
        <div className="doctor-appointments">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Today's Appointments</h1>
                    <p className="page-subtitle">
                        {format(new Date(), 'EEEE, MMMM dd, yyyy')}
                    </p>
                </div>
            </div>

            <div className="card">
                <div className="appointments-count">
                    Total Appointments: <strong>{appointments.length}</strong>
                    {' | '}
                    Completed: <strong>{completedCount}</strong>
                    {' | '}
                    Remaining: <strong>{appointments.length - completedCount}</strong>
                </div>

                {sortedAppointments.length > 0 ? (
                    <div className="data-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Done</th>
                                    <th>Name</th>
                                    <th>Phone Number</th>
                                    <th>Age</th>
                                    <th>Address</th>
                                    <th>Total Visits</th>
                                    {currentUser?.role !== 'assistant' && <th>Payment</th>}
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedAppointments.map((appointment) => {
                                    const { patient, visit, id } = appointment;
                                    const isCompleted = !!visit.completed;

                                    return (
                                        <tr
                                            key={id}
                                            className={isCompleted ? 'completed-row' : ''}
                                        >
                                            <td>
                                                <input
                                                    type="checkbox"
                                                    className="completion-checkbox"
                                                    checked={isCompleted}
                                                    onChange={() => handleToggleComplete(patient.id, visit.id)}
                                                />
                                            </td>
                                            <td className={`patient-name ${isCompleted ? 'completed-text' : ''}`}>
                                                {patient.name}
                                            </td>
                                            <td className={isCompleted ? 'completed-text' : ''}>
                                                {patient.phone}
                                            </td>
                                            <td className={isCompleted ? 'completed-text' : ''}>
                                                {calculateAge(patient.dateOfBirth)}
                                            </td>
                                            <td className={isCompleted ? 'completed-text' : ''}>
                                                {patient.address || 'N/A'}
                                            </td>
                                            <td className={isCompleted ? 'completed-text' : ''}>
                                                {patient.visits?.length || 0}
                                            </td>
                                            {currentUser?.role !== 'assistant' && (
                                                <td>
                                                    <span className={`payment-badge ${visit.payment ? 'paid' : 'unpaid'}`}>
                                                        {visit.payment ? `$${visit.payment}` : 'Not Paid'}
                                                    </span>
                                                </td>
                                            )}
                                            <td>
                                                <Button
                                                    variant="primary"
                                                    size="small"
                                                    onClick={() => handleViewDetails(appointment)}
                                                >
                                                    View Details
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="empty-state-icon">📅</div>
                        <div className="empty-state-text">No appointments for today</div>
                        <div className="empty-state-subtext">
                            There are no scheduled appointments for today
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DoctorAppointments;
