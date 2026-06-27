import { useState, useEffect } from 'react';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import './VitalsForm.css';

const VitalsForm = ({ vitals, onSave }) => {
    const [formData, setFormData] = useState({
        ageYears: '',
        ageMonths: '',
        weight: '',
        height: '',
        headCircumference: '',
        ...vitals,
    });

    const [hasChanges, setHasChanges] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setHasChanges(true);
    };

    const handleSave = () => {
        onSave(formData);
        setHasChanges(false);
    };

    return (
        <div className="vitals-form">
            <h3>Patient Vitals & Measurements</h3>

            <div className="form-row-centered">
                {/* Age Group */}
                <div className="vitals-group">
                    <label>Age</label>
                    <div className="age-inputs">
                        <div className="input-wrapper">
                            <input
                                name="ageYears"
                                type="number"
                                value={formData.ageYears}
                                onChange={handleChange}
                                placeholder="0"
                            />
                            <span className="unit">Y</span>
                        </div>
                        <div className="input-wrapper">
                            <input
                                name="ageMonths"
                                type="number"
                                value={formData.ageMonths}
                                onChange={handleChange}
                                placeholder="0"
                            />
                            <span className="unit">M</span>
                        </div>
                    </div>
                </div>

                {/* Weight */}
                <div className="vitals-group">
                    <label>Weight (kg)</label>
                    <div className="input-wrapper">
                        <input
                            name="weight"
                            type="number"
                            step="0.1"
                            value={formData.weight}
                            onChange={handleChange}
                            placeholder="0.0"
                        />
                    </div>
                </div>

                {/* Height */}
                <div className="vitals-group">
                    <label>Height (cm)</label>
                    <div className="input-wrapper">
                        <input
                            name="height"
                            type="number"
                            step="0.1"
                            value={formData.height}
                            onChange={handleChange}
                            placeholder="0.0"
                        />
                    </div>
                </div>

                {/* Head Circumference */}
                <div className="vitals-group">
                    <label>Head Circ. (cm)</label>
                    <div className="input-wrapper">
                        <input
                            name="headCircumference"
                            type="number"
                            step="0.1"
                            value={formData.headCircumference}
                            onChange={handleChange}
                            placeholder="0.0"
                        />
                    </div>
                </div>

                <div className="save-action">
                    <Button variant="primary" onClick={handleSave} disabled={!hasChanges}>
                        {hasChanges ? 'Save' : 'Saved'}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default VitalsForm;
