import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { storageService } from '../../services/storageService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { format } from 'date-fns';
import PatientForm from '../../components/PatientForm';
import './PatientDetails.css';

const PatientDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { currentUser } = useAuth();
    const { showToast } = useToast();
    const [patient, setPatient] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        const patientData = storageService.getPatient(id);
        setPatient(patientData);
        // Check if we should start in edit mode
        if (location.state?.editMode) {
            setIsEditing(true);
        }
    }, [id, location.state]);

    const handleUpdatePatient = (updatedData) => {
        try {
            const updatedPatient = storageService.updatePatient(id, updatedData);
            setPatient(updatedPatient);
            setIsEditing(false);
            // clear location state to prevent re-entering edit mode on refresh logic if implemented
            navigate('.', { replace: true, state: {} });
            showToast('Patient updated successfully', 'success');
        } catch (error) {
            console.error('Error updating patient:', error);
            showToast('Failed to update patient', 'error');
        }
    };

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

    const getNextAppointment = () => {
        if (!patient?.visits || patient.visits.length === 0) return null;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const futureVisits = patient.visits.filter(visit => {
            const visitDate = new Date(visit.date);
            visitDate.setHours(0, 0, 0, 0);
            return visitDate >= today;
        });

        if (futureVisits.length === 0) return null;

        futureVisits.sort((a, b) => new Date(a.date) - new Date(b.date));
        return futureVisits[0];
    };

    if (!patient) {
        return (
            <div className="patient-details">
                <div className="page-header">
                    <h1 className="page-title">Patient Not Found</h1>
                </div>
            </div>
        );
    }

    if (isEditing) {
        return (
            <div className="patient-details">
                <div className="page-header">
                    <h1 className="page-title">Edit Patient</h1>
                    <button className="back-btn" onClick={() => setIsEditing(false)}>← Back to Details</button>
                </div>
                <div className="card">
                    <PatientForm
                        initialData={patient}
                        onSubmit={handleUpdatePatient}
                        onCancel={() => setIsEditing(false)}
                        submitLabel="Save Changes"
                    />
                </div>
            </div>
        );
    }

    // Logic to separate Last Visit (past) from Next Appointment (future/today)
    const getLastPastVisit = () => {
        if (!patient?.visits) return null;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const pastVisits = patient.visits.filter(visit => {
            const visitDate = new Date(visit.date);
            visitDate.setHours(0, 0, 0, 0);
            return visitDate < today;
        });

        return pastVisits.length > 0 ? pastVisits[pastVisits.length - 1] : null;
    };

    const lastVisit = getLastPastVisit();
    const nextAppointment = getNextAppointment();

    // Data retrieval for occupations with backward compatibility
    const motherOccupation = patient.motherOccupation ||
        (typeof patient.familyInfo === 'object' ? patient.familyInfo.motherOccupation || patient.familyInfo.mother : 'N/A');
    const fatherOccupation = patient.fatherOccupation ||
        (typeof patient.familyInfo === 'object' ? patient.familyInfo.fatherOccupation || patient.familyInfo.father : 'N/A');

    return (
        <div className="patient-details">
            <div className="page-header">
                <h1 className="page-title">{patient.name}</h1>
                <button className="edit-btn" onClick={() => setIsEditing(true)}>Edit Patient</button>
            </div>

            <div className="card">
                <div className="table-container">
                    <table className="patient-info-table">
                        <thead>
                            <tr>
                                <th className="header-cell">Phone Number</th>
                                <th className="header-cell">Age</th>
                                <th className="header-cell">Address</th>
                                <th className="header-cell">Mother's Occupation</th>
                                <th className="header-cell">Father's Occupation</th>
                                <th className="header-cell">Total Visits</th>
                                <th className="header-cell">Last Visit</th>
                                <th className="header-cell">Next Appointment</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td className="value-cell">{patient.phone}</td>
                                <td className="value-cell">{calculateAge(patient.dateOfBirth)} years</td>
                                <td className="value-cell">{patient.address || 'N/A'}</td>
                                <td className="value-cell">{motherOccupation}</td>
                                <td className="value-cell">{fatherOccupation}</td>
                                <td className="value-cell custom-stat-value">{patient.visits?.length || 0}</td>
                                <td className="value-cell">
                                    {lastVisit
                                        ? format(new Date(lastVisit.date), 'MMM dd, yyyy')
                                        : 'No past visits'}
                                </td>
                                <td className="value-cell">
                                    {nextAppointment ? (
                                        <span className="appointment-date">
                                            {format(new Date(nextAppointment.date), 'MMM dd, yyyy')}
                                        </span>
                                    ) : (
                                        <span className="no-appointment">None</span>
                                    )}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Visit History */}
            {patient.visits && patient.visits.length > 0 && (
                <div className="card">
                    <h3 className="card-title">Visit History</h3>
                    <div className="visit-history">
                        {patient.visits
                            .slice()
                            .reverse()
                            .map((visit, index) => (
                                <div key={visit.id} className="visit-item">
                                    <div className="visit-header">
                                        <span className="visit-number">Visit #{patient.visits.length - index}</span>
                                        <span className="visit-date">
                                            {format(new Date(visit.date), 'MMM dd, yyyy')}
                                        </span>
                                    </div>
                                    {visit.payment && currentUser?.role !== 'assistant' && (
                                        <div className="visit-detail">
                                            <span className="detail-label">💰 Payment:</span>
                                            <span className="detail-value">{visit.payment}</span>
                                        </div>
                                    )}
                                    {visit.clinicalNotes && (
                                        <div className="visit-detail">
                                            <span className="detail-label">📝 Notes:</span>
                                            <span className="detail-value">{visit.clinicalNotes}</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PatientDetails;
