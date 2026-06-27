import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../../services/storageService';
import { usePatient } from '../../context/PatientContext';
import { useToast } from '../../context/ToastContext';
import FormField from '../../components/FormField';
import PatientForm from '../../components/PatientForm';
import './PatientRegistration.css';

const PatientRegistration = () => {
    const navigate = useNavigate();
    const { refreshPatients } = usePatient();
    const { showToast } = useToast();
    const [formData] = useState({
        name: '',
        phone: '',
        address: '',
        dateOfBirth: '',
        fatherOccupation: '',
        motherOccupation: '',
        referralSource: '',
        appointmentDate: new Date().toISOString().split('T')[0],
        payment: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (data) => {
        setIsSubmitting(true);

        try {
            // Check if phone number already exists
            const existing = storageService.searchPatients(data.phone);
            if (existing.length > 0) {
                showToast('A patient with this phone number already exists', 'error');
                setIsSubmitting(false);
                return;
            }

            // Create patient
            const patient = storageService.createPatient({
                name: data.name,
                phone: data.phone,
                address: data.address,
                dateOfBirth: data.dateOfBirth,
                fatherOccupation: data.fatherOccupation,
                motherOccupation: data.motherOccupation,
                referralSource: data.referralSource,
            });

            // Create initial visit
            storageService.createVisit(patient.id, {
                date: data.appointmentDate || new Date().toISOString().split('T')[0],
                payment: data.payment,
                createdBy: 'Receptionist',
            });

            // Refresh patient list
            refreshPatients();

            // Show success and redirect
            showToast('Patient registered successfully!', 'success');
            navigate('/receptionist');
        } catch (error) {
            console.error('Registration error:', error);
            showToast('An error occurred while registering the patient', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="patient-registration">
            <div className="page-header">
                <h1 className="page-title">New Patient Registration</h1>
                <p className="page-subtitle">Register a new patient and schedule first appointment</p>
            </div>

            <div className="card">
                <PatientForm
                    initialData={formData}
                    onSubmit={handleSubmit}
                    onCancel={() => navigate('/receptionist')}
                    submitLabel="Register Patient"
                    isSubmitting={isSubmitting}
                >
                    <div className="form-row">
                        <FormField
                            label="Appointment Date"
                            name="appointmentDate"
                            type="date"
                            required
                        />
                    </div>

                    <FormField
                        label="Payment Information"
                        name="payment"
                        placeholder="Payment amount or notes"
                    />
                </PatientForm>
            </div>
        </div>
    );
};

export default PatientRegistration;

