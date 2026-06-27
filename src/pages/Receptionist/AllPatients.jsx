import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatient } from '../../context/PatientContext';
import { useToast } from '../../context/ToastContext';
import { format } from 'date-fns';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import AppointmentModal from '../../components/AppointmentModal';
import './AllPatients.css';

const AllPatients = () => {
    const navigate = useNavigate();
    const { patients, refreshPatients } = usePatient();
    const { showToast } = useToast();
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredPatients, setFilteredPatients] = useState([]);

    // Dropdown and modal states
    const [activeDropdown, setActiveDropdown] = useState(null);
    const [dropdownPosition, setDropdownPosition] = useState('below');
    const [showAppointmentModal, setShowAppointmentModal] = useState(false);
    const [selectedPatientForAppointment, setSelectedPatientForAppointment] = useState(null);
    const dropdownRefs = useRef({});

    useEffect(() => {
        refreshPatients();
    }, []);

    useEffect(() => {
        if (!searchQuery.trim()) {
            setFilteredPatients(patients);
        } else {
            const query = searchQuery.toLowerCase();
            const filtered = patients.filter(
                (patient) =>
                    patient.name.toLowerCase().includes(query) ||
                    patient.phone.includes(query)
            );
            setFilteredPatients(filtered);
        }
    }, [searchQuery, patients]);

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

    const handleRowClick = (patientId) => {
        navigate(`/receptionist/patient/${patientId}`);
    };

    const toggleDropdown = (e, patientId) => {
        e.stopPropagation();

        if (activeDropdown === patientId) {
            setActiveDropdown(null);
            return;
        }

        setActiveDropdown(patientId);

        // Capture button reference before setTimeout
        const button = e.currentTarget;

        // Check if dropdown should appear above or below
        setTimeout(() => {
            if (!button) return;

            const rect = button.getBoundingClientRect();
            const viewportHeight = window.innerHeight;
            const spaceBelow = viewportHeight - rect.bottom;
            const spaceAbove = rect.top;

            // If less than 200px space below and more space above, show dropdown above
            if (spaceBelow < 200 && spaceAbove > spaceBelow) {
                setDropdownPosition('above');
            } else {
                setDropdownPosition('below');
            }
        }, 0);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = () => setActiveDropdown(null);
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    const handleAction = (e, action, patientId) => {
        e.stopPropagation();
        setActiveDropdown(null);

        if (action === 'view') {
            navigate(`/receptionist/patient/${patientId}`);
        } else if (action === 'edit') {
            navigate(`/receptionist/patient/${patientId}`, { state: { editMode: true } });
        } else if (action === 'add-visit') {
            setSelectedPatientForAppointment(patientId);
            setShowAppointmentModal(true);
        }
    };

    const handleAppointmentCreated = () => {
        refreshPatients();
        showToast('Appointment created successfully!', 'success');
    };

    return (
        <div className="all-patients">
            <div className="page-header">
                <h1 className="page-title">All Patients</h1>
                <p className="page-subtitle">
                    Search and view all registered patients
                </p>
            </div>

            <div className="card search-section">
                <div className="search-bar">
                    <FormField
                        label="Search Patients"
                        name="search"
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by name or phone number..."
                    />
                </div>
                <div className="search-results-count">
                    Showing {filteredPatients.length} of {patients.length} patients
                </div>
            </div>

            <div className="card">
                {filteredPatients.length > 0 ? (
                    <div className="data-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Phone Number</th>
                                    <th>Age</th>
                                    <th>Last Visit</th>
                                    <th>Total Visits</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPatients.map((patient) => {
                                    // Logic to find the actual last past visit
                                    const getLastPastVisit = (visits) => {
                                        if (!visits || visits.length === 0) return null;
                                        const today = new Date();
                                        today.setHours(0, 0, 0, 0);
                                        const pastVisits = visits.filter(v => {
                                            const vDate = new Date(v.date);
                                            vDate.setHours(0, 0, 0, 0);
                                            return vDate < today;
                                        });
                                        return pastVisits.length > 0 ? pastVisits[pastVisits.length - 1] : null;
                                    };

                                    const lastVisit = getLastPastVisit(patient.visits);
                                    return (
                                        <tr
                                            key={patient.id}
                                            onClick={() => handleRowClick(patient.id)}
                                            style={{ cursor: 'pointer' }}
                                            className="clickable-row"
                                        >
                                            <td>{patient.name}</td>
                                            <td>{patient.phone}</td>
                                            <td>{calculateAge(patient.dateOfBirth)}</td>
                                            <td>
                                                {lastVisit
                                                    ? format(new Date(lastVisit.date), 'MMM dd, yyyy')
                                                    : 'No visits'}
                                            </td>
                                            <td>{patient.visits?.length || 0}</td>
                                            <td>
                                                <div className="action-menu-container">
                                                    <button
                                                        className="action-menu-trigger"
                                                        onClick={(e) => toggleDropdown(e, patient.id)}
                                                    >
                                                        ⋮
                                                    </button>
                                                    {activeDropdown === patient.id && (
                                                        <div
                                                            className={`action-dropdown ${dropdownPosition === 'above' ? 'dropdown-above' : ''}`}
                                                            ref={el => dropdownRefs.current[patient.id] = el}
                                                        >
                                                            <button onClick={(e) => handleAction(e, 'view', patient.id)}>
                                                                View Details
                                                            </button>
                                                            <button onClick={(e) => handleAction(e, 'edit', patient.id)}>
                                                                Edit Patient
                                                            </button>
                                                            <button onClick={(e) => handleAction(e, 'add-visit', patient.id)}>
                                                                Add New Visit
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="empty-state">
                        <div className="empty-state-icon">🔍</div>
                        <div className="empty-state-text">
                            {searchQuery ? 'No patients found' : 'No patients registered yet'}
                        </div>
                        <div className="empty-state-subtext">
                            {searchQuery
                                ? `No patients match "${searchQuery}"`
                                : 'Click "Register New Patient" to get started'}
                        </div>
                    </div>
                )}
            </div>

            <AppointmentModal
                isOpen={showAppointmentModal}
                onClose={() => setShowAppointmentModal(false)}
                preSelectedPatientId={selectedPatientForAppointment}
                onAppointmentCreated={handleAppointmentCreated}
            />
        </div>
    );
};

export default AllPatients;
