import { useState } from 'react';
import { symptomCategories } from '../../data/symptoms';
import Button from '../../components/Button';
import './SymptomsSelector.css';

const SymptomsSelector = ({ selectedSymptoms = [], onSave }) => {
    const [symptoms, setSymptoms] = useState(selectedSymptoms);
    const [expandedCategories, setExpandedCategories] = useState({});
    const [searchQuery, setSearchQuery] = useState('');
    const [hasChanges, setHasChanges] = useState(false);

    const toggleCategory = (categoryId) => {
        setExpandedCategories(prev => ({
            ...prev,
            [categoryId]: !prev[categoryId],
        }));
    };

    const toggleSymptom = (symptom) => {
        const updated = symptoms.includes(symptom)
            ? symptoms.filter(s => s !== symptom)
            : [...symptoms, symptom];
        setSymptoms(updated);
        setHasChanges(true);
    };

    const handleSave = () => {
        onSave(symptoms);
        setHasChanges(false);
    };

    const filteredCategories = symptomCategories.map(category => ({
        ...category,
        symptoms: category.symptoms.filter(symptom =>
            symptom.toLowerCase().includes(searchQuery.toLowerCase())
        ),
    })).filter(category => category.symptoms.length > 0);

    return (
        <div className="symptoms-selector">
            <h3>Symptoms</h3>

            {/* Search */}
            <div className="search-box">
                <input
                    type="text"
                    placeholder="Search symptoms..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="search-input"
                />
            </div>

            {/* Selected Symptoms Summary */}
            {symptoms.length > 0 && (
                <div className="selected-summary">
                    <strong>Selected ({symptoms.length}):</strong>
                    <div className="selected-tags">
                        {symptoms.map((symptom, idx) => (
                            <span key={idx} className="symptom-tag">
                                {symptom}
                                <button
                                    className="remove-tag"
                                    onClick={() => toggleSymptom(symptom)}
                                    aria-label="Remove"
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Symptom Categories */}
            <div className="symptom-categories">
                {filteredCategories.map(category => (
                    <div key={category.id} className="category-section">
                        <button
                            className="category-header"
                            onClick={() => toggleCategory(category.id)}
                        >
                            <span className="category-icon">
                                {expandedCategories[category.id] ? '▼' : '▶'}
                            </span>
                            <span className="category-name">{category.name}</span>
                            <span className="category-count">({category.symptoms.length})</span>
                        </button>

                        {expandedCategories[category.id] && (
                            <div className="symptom-list">
                                {category.symptoms.map((symptom, idx) => (
                                    <label key={idx} className="symptom-item">
                                        <input
                                            type="checkbox"
                                            checked={symptoms.includes(symptom)}
                                            onChange={() => toggleSymptom(symptom)}
                                        />
                                        <span>{symptom}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div className="form-actions">
                <Button variant="primary" onClick={handleSave} disabled={!hasChanges}>
                    {hasChanges ? 'Save Changes' : 'Saved'}
                </Button>
            </div>
        </div>
    );
};

export default SymptomsSelector;
