import { useState } from 'react';
import { diagnosisCategories, searchDiagnoses } from '../../data/diagnoses';
import Button from '../../components/Button';
import './DiagnosisSelector.css';

const DiagnosisSelector = ({ diagnoses = [], onSave }) => {
    const [selectedDiagnoses, setSelectedDiagnoses] = useState(diagnoses);
    const [searchQuery, setSearchQuery] = useState('');
    const [customDiagnosis, setCustomDiagnosis] = useState('');
    const [showCustomInput, setShowCustomInput] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);

    const filteredDiagnoses = searchQuery
        ? searchDiagnoses(searchQuery)
        : [];

    const addDiagnosis = (diagnosis) => {
        if (!selectedDiagnoses.includes(diagnosis)) {
            setSelectedDiagnoses([...selectedDiagnoses, diagnosis]);
            setHasChanges(true);
            setSearchQuery('');
        }
    };

    const removeDiagnosis = (diagnosis) => {
        setSelectedDiagnoses(selectedDiagnoses.filter(d => d !== diagnosis));
        setHasChanges(true);
    };

    const addCustomDiagnosis = () => {
        if (customDiagnosis.trim() && !selectedDiagnoses.includes(customDiagnosis.trim())) {
            setSelectedDiagnoses([...selectedDiagnoses, customDiagnosis.trim()]);
            setHasChanges(true);
            setCustomDiagnosis('');
            setShowCustomInput(false);
        }
    };

    const handleSave = () => {
        onSave(selectedDiagnoses);
        setHasChanges(false);
    };

    return (
        <div className="diagnosis-selector">
            <h3>Diagnosis & Prescribe</h3>

            {/* Search Box */}
            <div className="search-section">
                <input
                    type="text"
                    placeholder="Search diagnoses..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="search-input"
                />

                {searchQuery && filteredDiagnoses.length > 0 && (
                    <div className="search-results">
                        {filteredDiagnoses.slice(0, 20).map((item, idx) => (
                            <button
                                key={idx}
                                className="search-result-item"
                                onClick={() => addDiagnosis(item.name)}
                            >
                                <span className="diagnosis-name">{item.name}</span>
                                <span className="diagnosis-category">{item.category}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Custom Diagnosis */}
            <div className="custom-section">
                {showCustomInput ? (
                    <div className="custom-input-group">
                        <input
                            type="text"
                            placeholder="Enter custom diagnosis..."
                            value={customDiagnosis}
                            onChange={(e) => setCustomDiagnosis(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && addCustomDiagnosis()}
                            className="custom-input"
                            autoFocus
                        />
                        <Button size="small" onClick={addCustomDiagnosis}>Add</Button>
                        <Button
                            size="small"
                            variant="secondary"
                            onClick={() => {
                                setShowCustomInput(false);
                                setCustomDiagnosis('');
                            }}
                        >
                            Cancel
                        </Button>
                    </div>
                ) : (
                    <Button
                        variant="outline"
                        size="small"
                        onClick={() => setShowCustomInput(true)}
                    >
                        + Add Custom Diagnosis
                    </Button>
                )}
            </div>

            {/* Selected Diagnoses */}
            {selectedDiagnoses.length > 0 && (
                <div className="selected-diagnoses">
                    <h4>Selected Diagnoses ({selectedDiagnoses.length})</h4>
                    <div className="diagnosis-list">
                        {selectedDiagnoses.map((diagnosis, idx) => (
                            <div key={idx} className="diagnosis-item">
                                <span className="diagnosis-number">{idx + 1}.</span>
                                <span className="diagnosis-text">{diagnosis}</span>
                                <button
                                    className="remove-btn"
                                    onClick={() => removeDiagnosis(diagnosis)}
                                    aria-label="Remove"
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {selectedDiagnoses.length === 0 && (
                <div className="empty-state">
                    <div className="empty-state-icon">📝</div>
                    <div className="empty-state-text">No diagnoses selected</div>
                    <div className="empty-state-subtext">
                        Search for diagnoses above or add a custom diagnosis
                    </div>
                </div>
            )}

            <div className="form-actions">
                <Button variant="primary" onClick={handleSave} disabled={!hasChanges}>
                    {hasChanges ? 'Save Changes' : 'Saved'}
                </Button>
            </div>
        </div>
    );
};

export default DiagnosisSelector;
