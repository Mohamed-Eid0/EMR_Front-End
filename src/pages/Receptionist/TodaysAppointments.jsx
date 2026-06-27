import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatient } from '../../context/PatientContext';
import { storageService } from '../../services/storageService';
import { format } from 'date-fns';
import Button from '../../components/Button';
import PaymentModal from '../../components/PaymentModal';
import './TodaysAppointments.css';

const TodaysAppointments = () => {
    const navigate = useNavigate();
    const { patients, refreshPatients } = usePatient();
    const [todayAppointments, setTodayAppointments] = useState([]);
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [showPaymentModal, setShowPaymentModal] = useState(false);

    useEffect(() => {
        refreshPatients();
    }, []);

    useEffect(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const appointments = [];
        patients.forEach((patient) => {
            patient.visits?.forEach((visit) => {
                const visitDate = new Date(visit.date);
                visitDate.setHours(0, 0, 0, 0);
                if (visitDate.getTime() === today.getTime()) {
                    appointments.push({
                        patient,
                        visit,
                        id: `${patient.id}-${visit.id}`,
                    });
                }
            });
        });

        setTodayAppointments(appointments);
    }, [patients]);

    // Sort: incomplete first, then completed; within each group order by createdAt asc (first come, first served)
    const sortedAppointments = [...todayAppointments].sort((a, b) => {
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

    const handlePaymentClick = (appointment) => {
        setSelectedAppointment(appointment);
        setShowPaymentModal(true);
    };

    const handlePaymentSave = (paymentData) => {
        if (!selectedAppointment) return;

        storageService.updateVisit(
            selectedAppointment.patient.id,
            selectedAppointment.visit.id,
            {
                payment: paymentData.payment,
                clinicalNotes: paymentData.notes,
            }
        );

        refreshPatients();
        setShowPaymentModal(false);
        setSelectedAppointment(null);
    };

    const handleViewDetails = (patientId) => {
        navigate(`/receptionist/patient/${patientId}`);
    };

    const handleToggleComplete = (patientId, visitId) => {
        storageService.toggleVisitCompletion(patientId, visitId);
        if (refreshPatients) refreshPatients();
    };

    const completedCount = todayAppointments.filter(a => a.visit.completed).length;

    return (
        <div className="todays-appointments">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Today's Appointments</h1>
                    <p className="page-subtitle">
                        {format(new Date(), 'EEEE, MMMM dd, yyyy')}
                    </p>
                </div>
                <Button
                    variant="primary"
                    onClick={() => navigate('/receptionist/register')}
                >
                    + Add Appointment
                </Button>
            </div>

            <div className="card">
                <div className="appointments-count">
                    Total Appointments: <strong>{todayAppointments.length}</strong>
                    {' | '}
                    Completed: <strong>{completedCount}</strong>
                    {' | '}
                    Remaining: <strong>{todayAppointments.length - completedCount}</strong>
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
                                    <th>Last Visit</th>
                                    <th>Payment</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedAppointments.map((appointment) => {
                                    const { patient, visit, id } = appointment;
                                    const lastVisit = patient.visits?.[patient.visits.length - 1];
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
                                            <td className={isCompleted ? 'completed-text' : ''}>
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
                                            <td className={isCompleted ? 'completed-text' : ''}>
                                                {lastVisit && lastVisit.id !== visit.id
                                                    ? format(new Date(lastVisit.date), 'MMM dd, yyyy')
                                                    : 'First visit'}
                                            </td>
                                            <td>
                                                <Button
                                                    variant={visit.payment ? 'success' : 'outline'}
                                                    size="small"
                                                    onClick={() => handlePaymentClick(appointment)}
                                                >
                                                    {visit.payment ? `${visit.payment}` : 'Add Payment'}
                                                </Button>
                                            </td>
                                            <td>
                                                <Button
                                                    variant="primary"
                                                    size="small"
                                                    onClick={() => handleViewDetails(patient.id)}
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

            {/* Payment Modal */}
            <PaymentModal
                isOpen={showPaymentModal}
                onClose={() => {
                    setShowPaymentModal(false);
                    setSelectedAppointment(null);
                }}
                patient={selectedAppointment?.patient}
                visit={selectedAppointment?.visit}
                onSave={handlePaymentSave}
            />
        </div>
    );
};

export default TodaysAppointments;
