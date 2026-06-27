import { usePatient } from '../context/PatientContext';
import { format } from 'date-fns';
import './Header.css';

const Header = () => {
    const { currentPatient, getCurrentVisit, currentPatient: patient } = usePatient();
    const currentVisit = getCurrentVisit();

    const calculateAge = (birthDate) => {
        if (!birthDate) return 'N/A';
        const today = new Date();
        const birth = new Date(birthDate);
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        return age;
    };

    return (
        <div className="header">
            <div className="header-content">
                {currentPatient ? (
                    <div className="patient-info-header">
                        <div className="patient-main-info">
                            <h2 className="patient-name">{currentPatient.name}</h2>
                            <div className="patient-meta">
                                <span className="patient-meta-item">
                                    📞 {currentPatient.phone}
                                </span>
                                {currentPatient.dateOfBirth && (
                                    <span className="patient-meta-item">
                                        🎂 {calculateAge(currentPatient.dateOfBirth)} years old
                                    </span>
                                )}
                                {currentVisit && (
                                    <span className="patient-meta-item">
                                        📅 Visit: {format(new Date(currentVisit.date), 'MMM dd, yyyy')}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="no-patient">
                        {/* Empty - no text shown when no patient selected */}
                    </div>
                )}

                <div className="header-actions">
                    <div className="current-time">
                        {format(new Date(), 'MMM dd, yyyy - HH:mm')}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Header;
