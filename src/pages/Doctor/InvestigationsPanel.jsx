import { useState } from 'react';
import { investigationCategories } from '../../data/investigations';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import './InvestigationsPanel.css';

const InvestigationsPanel = ({ investigations = {}, onSave }) => {
    const [expandedCategories, setExpandedCategories] = useState({});
    const [activeInvestigation, setActiveInvestigation] = useState(null);
    const [investigationData, setInvestigationData] = useState(investigations);
    const [hasChanges, setHasChanges] = useState(false);

    const toggleCategory = (categoryId) => {
        setExpandedCategories(prev => ({
            ...prev,
            [categoryId]: !prev[categoryId],
        }));
    };

    const openInvestigation = (investigation) => {
        setActiveInvestigation(investigation);
    };

    const closeInvestigation = () => {
        setActiveInvestigation(null);
    };

    const handleFieldChange = (investigationId, fieldName, value) => {
        setInvestigationData(prev => ({
            ...prev,
            [investigationId]: {
                ...prev[investigationId],
                [fieldName]: value,
            },
        }));
        setHasChanges(true);
    };

    const handleSave = () => {
        onSave(investigationData);
        setHasChanges(false);
        setActiveInvestigation(null);
    };

    const renderInvestigationForm = (investigation) => {
        const data = investigationData[investigation.id] || {};

        return (
            <div className="investigation-form">
                <div className="form-header">
                    <h4>{investigation.name}</h4>
                    <button className="close-btn" onClick={closeInvestigation}>×</button>
                </div>

                <div className="form-fields">
                    {investigation.fields.map((field, idx) => (
                        <FormField
                            key={idx}
                            label={`${field.label}${field.unit ? ` (${field.unit})` : ''}`}
                            name={field.name}
                            type={field.type}
                            value={data[field.name] || ''}
                            onChange={(e) => handleFieldChange(investigation.id, field.name, e.target.value)}
                            placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                            rows={field.type === 'textarea' ? 4 : undefined}
                        />
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="investigations-panel">
            <h3>Investigations</h3>

            <div className="investigations-layout">
                {/* Left Panel - Investigation List */}
                <div className="investigation-list">
                    {investigationCategories.map(category => (
                        <div key={category.id} className="category-section">
                            <button
                                className="category-header"
                                onClick={() => toggleCategory(category.id)}
                            >
                                <span className="category-icon">
                                    {expandedCategories[category.id] ? '▼' : '▶'}
                                </span>
                                <span className="category-name">{category.name}</span>
                            </button>

                            {expandedCategories[category.id] && (
                                <div className="investigation-items">
                                    {category.investigations.map(investigation => {
                                        const hasData = investigationData[investigation.id];
                                        return (
                                            <button
                                                key={investigation.id}
                                                className={`investigation-item ${activeInvestigation?.id === investigation.id ? 'active' : ''} ${hasData ? 'has-data' : ''}`}
                                                onClick={() => openInvestigation(investigation)}
                                            >
                                                {hasData && <span className="data-indicator">●</span>}
                                                {investigation.name}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Right Panel - Investigation Form */}
                <div className="investigation-detail">
                    {activeInvestigation ? (
                        renderInvestigationForm(activeInvestigation)
                    ) : (
                        <div className="empty-state">
                            <div className="empty-state-icon">🔬</div>
                            <div className="empty-state-text">Select an investigation</div>
                            <div className="empty-state-subtext">
                                Click on an investigation from the list to enter or view data
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="form-actions">
                <Button variant="primary" onClick={handleSave} disabled={!hasChanges}>
                    {hasChanges ? 'Save Changes' : 'Saved'}
                </Button>
            </div>
        </div>
    );
};

export default InvestigationsPanel;
