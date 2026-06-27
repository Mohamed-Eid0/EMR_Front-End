import { useState, useEffect } from 'react';
import Modal from './Modal';
import FormField from './FormField';
import Button from './Button';
import { storageService } from '../services/storageService';
import { usePatient } from '../context/PatientContext';

const AppointmentModal = ({ isOpen, onClose, preSelectedPatientId = null, onAppointmentCreated }) => {
    const { patients } = usePatient();
    const [selectedPatientId, setSelectedPatientId] = useState('');
    const [visitDate, setVisitDate] = useState(new Date().toISOString().split('T')[0]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            setSelectedPatientId(preSelectedPatientId || '');
            setVisitDate(new Date().toISOString().split('T')[0]);
            setError('');
        }
    }, [isOpen, preSelectedPatientId]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedPatientId) {
            setError('Please select a patient');
            return;
        }

        if (!visitDate) {
            setError('Please select a date');
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            const result = storageService.createVisit(selectedPatientId, {
                date: visitDate,
                createdBy: 'Receptionist'
            });

            if (result) {
                if (onAppointmentCreated) onAppointmentCreated();
                onClose();
            } else {
                setError('Failed to create appointment');
            }
        } catch (err) {
            console.error(err);
            setError('An error occurred');
        } finally {
            setIsSubmitting(false);
        }
    };

    const [searchTerm, setSearchTerm] = useState('');
    const [filteredPatients, setFilteredPatients] = useState([]);

    useEffect(() => {
        if (!searchTerm.trim()) {
            setFilteredPatients(patients);
        } else {
            const lowerTerm = searchTerm.toLowerCase();
            const filtered = patients.filter(p =>
                p.name.toLowerCase().includes(lowerTerm) ||
                p.phone.includes(lowerTerm)
            );
            setFilteredPatients(filtered);
        }
    }, [searchTerm, patients]);

    const handlePatientSelect = (patientId) => {
        setSelectedPatientId(patientId);
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={preSelectedPatientId ? "New Appointment" : "Existing Patient Appointment"}
        >
            <form onSubmit={handleSubmit} className="appointment-form">
                {!preSelectedPatientId && (
                    <div className="form-group patient-search-group">
                        <label className="form-label">Select Patient *</label>
                        <input
                            type="text"
                            className="form-input search-input"
                            placeholder="Search by name or phone..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <div className="patient-list-container">
                            {filteredPatients.length > 0 ? (
                                <ul className="patient-list">
                                    {filteredPatients.map(patient => (
                                        <li
                                            key={patient.id}
                                            className={`patient-list-item ${selectedPatientId === patient.id ? 'selected' : ''}`}
                                            onClick={() => handlePatientSelect(patient.id)}
                                        >
                                            <span className="patient-name">{patient.name}</span>
                                            <span className="patient-phone">{patient.phone}</span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="no-results">No patients found</div>
                            )}
                        </div>
                        {selectedPatientId && <div className="selected-patient-feedback">Selected: {patients.find(p => p.id === selectedPatientId)?.name}</div>}
                    </div>
                )}

                <FormField
                    label="Appointment Date"
                    name="date"
                    type="date"
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    required
                />

                {error && <div className="error-message">{error}</div>}

                <div className="form-actions">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="primary" disabled={isSubmitting}>
                        Schedule Appointment
                    </Button>
                </div>
            </form>
            <style>{`
                .patient-search-group {
                    margin-bottom: 1.5rem;
                }
                .form-label {
                    display: block;
                    margin-bottom: 0.5rem;
                    font-weight: 500;
                    color: #374151;
                }
                .search-input {
                    width: 100%;
                    padding: 0.75rem;
                    border: 1px solid #d1d5db;
                    border-radius: 6px;
                    margin-bottom: 0.5rem;
                    font-size: 0.95rem;
                }
                .patient-list-container {
                    border: 1px solid #e5e7eb;
                    border-radius: 6px;
                    height: 200px; /* Increased height as requested */
                    overflow-y: auto;
                    background: #f9fafb;
                }
                .patient-list {
                    list-style: none;
                    padding: 0;
                    margin: 0;
                }
                .patient-list-item {
                    padding: 0.75rem 1rem;
                    border-bottom: 1px solid #f3f4f6;
                    cursor: pointer;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    transition: background-color 0.2s;
                }
                .patient-list-item:last-child {
                    border-bottom: none;
                }
                .patient-list-item:hover {
                    background-color: #f3f4f6;
                }
                .patient-list-item.selected {
                    background-color: #e0e7ff;
                    border-left: 4px solid #4f46e5;
                }
                .patient-name {
                    font-weight: 500;
                    color: #111827;
                }
                .patient-phone {
                    color: #6b7280;
                    font-size: 0.9rem;
                }
                .no-results {
                    padding: 2rem;
                    text-align: center;
                    color: #9ca3af;
                }
                .selected-patient-feedback {
                    margin-top: 0.5rem;
                    font-size: 0.9rem;
                    color: #059669;
                    font-weight: 500;
                }
                .error-message {
                    color: #dc2626;
                    margin-bottom: 1rem;
                    font-size: 0.9rem;
                }
            `}</style>
        </Modal>
    );
};

export default AppointmentModal;
