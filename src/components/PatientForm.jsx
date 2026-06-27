import { useState, useEffect, cloneElement, Children } from 'react';
import FormField from './FormField';
import Button from './Button';

const PatientForm = ({ initialData, onSubmit, onCancel, submitLabel = 'Save', isSubmitting = false, children }) => {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        address: '',
        dateOfBirth: '',
        fatherOccupation: '',
        motherOccupation: '',
        referralSource: '',
        ...initialData
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (initialData) {
            setFormData(prev => ({ ...prev, ...initialData }));
        }
    }, [initialData]);

    const referralOptions = [
        { value: 'facebook', label: 'Facebook' },
        { value: 'friend', label: 'Friend' },
        { value: 'another_doctor', label: 'Another Doctor' },
        { value: 'other', label: 'Other' },
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Patient name is required';
        }

        if (!formData.phone.trim()) {
            newErrors.phone = 'Phone number is required';
        } else if (!/^\d{10,}$/.test(formData.phone.replace(/[-\s]/g, ''))) {
            newErrors.phone = 'Please enter a valid phone number (at least 10 digits)';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validateForm()) return;
        onSubmit(formData);
    };

    // Clone children elements and inject formData and handleChange
    const renderChildren = () => {
        if (!children) return null;

        return Children.map(children, child => {
            if (!child) return null;

            // If it's a div wrapper, clone its children recursively
            if (child.type === 'div') {
                return cloneElement(child, {
                    children: Children.map(child.props.children, grandChild => {
                        if (!grandChild) return null;
                        if (grandChild.type === FormField) {
                            return cloneElement(grandChild, {
                                value: formData[grandChild.props.name] || '',
                                onChange: handleChange
                            });
                        }
                        return grandChild;
                    })
                });
            }

            // If it's a FormField, inject the props
            if (child.type === FormField) {
                return cloneElement(child, {
                    value: formData[child.props.name] || '',
                    onChange: handleChange
                });
            }

            return child;
        });
    };

    return (
        <form onSubmit={handleSubmit} className="patient-form">
            <div className="form-section">
                <h3 className="section-title">Patient Information</h3>

                <FormField
                    label="Full Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    error={errors.name}
                    required
                    placeholder="Enter patient's full name"
                />

                <div className="form-row">
                    <FormField
                        label="Phone Number"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleChange}
                        error={errors.phone}
                        required
                        placeholder="e.g., 0123456789"
                    />

                    <FormField
                        label="Date of Birth"
                        name="dateOfBirth"
                        type="date"
                        value={formData.dateOfBirth}
                        onChange={handleChange}
                    />
                </div>

                <FormField
                    label="Address"
                    name="address"
                    type="textarea"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter patient's address"
                    rows={2}
                />
            </div>

            <div className="form-section">
                <h3 className="section-title">Family Information</h3>

                <div className="form-row">
                    <FormField
                        label="Father's Occupation"
                        name="fatherOccupation"
                        value={formData.fatherOccupation}
                        onChange={handleChange}
                        placeholder="Enter father's occupation"
                    />

                    <FormField
                        label="Mother's Occupation"
                        name="motherOccupation"
                        value={formData.motherOccupation}
                        onChange={handleChange}
                        placeholder="Enter mother's occupation"
                    />
                </div>
            </div>

            <div className="form-section">
                <h3 className="section-title">Additional Details</h3>
                <div className="form-row">
                    <FormField
                        label="Referral Source"
                        name="referralSource"
                        type="select"
                        value={formData.referralSource}
                        onChange={handleChange}
                        options={referralOptions}
                        placeholder="How did they hear about us?"
                    />
                </div>
                {/* Render additional fields passed as children */}
                {renderChildren()}
            </div>

            <div className="form-actions">
                {onCancel && (
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onCancel}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                )}
                <Button
                    type="submit"
                    variant="primary"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? 'Saving...' : submitLabel}
                </Button>
            </div>
        </form>
    );
};

export default PatientForm;
