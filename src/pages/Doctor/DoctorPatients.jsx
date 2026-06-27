import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatient } from '../../context/PatientContext';
import { format } from 'date-fns';
import Button from '../../components/Button';
import './DoctorPatients.css';

const DoctorPatients = () => {
    const navigate = useNavigate();
    const { patients, selectPatient } = usePatient();
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredPatients, setFilteredPatients] = useState([]);

    useEffect(() => {
        setFilteredPatients(patients);
    }, [patients]);

    useEffect(() => {
        if (!searchTerm.trim()) {
            setFilteredPatients(patients);
            return;
        }

        const term = searchTerm.toLowerCase();
        const filtered = patients.filter(
            (patient) =>
                patient.name.toLowerCase().includes(term) ||
                patient.phone.includes(term)
        );
        setFilteredPatients(filtered);
    }, [searchTerm, patients]);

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

    const handleViewDetails = (patient) => {
        selectPatient(patient.id);
        navigate('/doctor');
    };

    return (
        <div className="doctor-patients">
            <div className="page-header">
                <h1 className="page-title">All Patients</h1>
                <p className="page-subtitle">View and manage patient records</p>
            </div>

            <div className="card">
                {/* Search Bar */}
                <div className="search-section">
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search by name or phone number..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <div className="search-results-count">
                        Showing {filteredPatients.length} of {patients.length} patients
                    </div>
                </div>

                {/* Patients Table */}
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
                                    const lastVisit = patient.visits?.[patient.visits.length - 1];
                                    return (
                                        <tr key={patient.id}>
                                            <td className="patient-name">{patient.name}</td>
                                            <td>{patient.phone}</td>
                                            <td>{calculateAge(patient.dateOfBirth)}</td>
                                            <td>
                                                {lastVisit
                                                    ? format(new Date(lastVisit.date), 'MMM dd, yyyy')
                                                    : 'No visits'}
                                            </td>
                                            <td>{patient.visits?.length || 0}</td>
                                            <td>
                                                <Button
                                                    variant="primary"
                                                    size="small"
                                                    onClick={() => handleViewDetails(patient)}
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
                        <div className="empty-state-icon">🔍</div>
                        <div className="empty-state-text">No patients found</div>
                        <div className="empty-state-subtext">
                            {searchTerm
                                ? 'Try adjusting your search terms'
                                : 'No patients registered yet'}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DoctorPatients;
