import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePatient } from '../context/PatientContext';
import FormField from './FormField';
import Button from './Button';
import './PatientSearch.css';

const PatientSearch = () => {
    const navigate = useNavigate();
    const { patients, selectPatient } = usePatient();
    const [searchPhone, setSearchPhone] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = () => {
        if (!searchPhone.trim()) {
            setSearchResults([]);
            setHasSearched(true);
            return;
        }

        const results = patients.filter(patient =>
            patient.phone.includes(searchPhone.trim())
        );

        setSearchResults(results);
        setHasSearched(true);
    };

    const handleSelectPatient = (patient) => {
        selectPatient(patient.id);
        navigate('/doctor'); // Ensure we navigate to the doctor dashboard
    };

    // Auto-search when typing (debounce could be added for better performance)
    useEffect(() => {
        if (searchPhone.length >= 3) {
            const results = patients.filter(patient =>
                patient.phone.includes(searchPhone.trim())
            );
            setSearchResults(results);
            setHasSearched(true);
        } else if (searchPhone.length === 0) {
            setSearchResults([]);
            setHasSearched(false);
        }
    }, [searchPhone, patients]);

    return (
        <div className="patient-search-component">
            <h3>Search Patient</h3>
            <div className="search-input-group">
                <FormField
                    label="Phone Number"
                    name="phone"
                    type="tel"
                    value={searchPhone}
                    onChange={(e) => setSearchPhone(e.target.value)}
                    placeholder="Enter phone number"
                />
                <Button onClick={handleSearch} variant="primary">
                    Search
                </Button>
            </div>

            {hasSearched && (
                <div className="search-results">
                    <h4>Results ({searchResults.length})</h4>
                    {searchResults.length > 0 ? (
                        searchResults.map((patient) => (
                            <div key={patient.id} className="result-item">
                                <div>
                                    <strong>{patient.name}</strong>
                                    <span className="patient-phone">{patient.phone}</span>
                                </div>
                                <Button size="small" onClick={() => handleSelectPatient(patient)}>
                                    Select
                                </Button>
                            </div>
                        ))
                    ) : (
                        <div className="no-results">
                            No patients found with that phone number.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default PatientSearch;
