import './FormField.css';

const FormField = ({
    label,
    name,
    type = 'text',
    value,
    onChange,
    error,
    required = false,
    placeholder,
    disabled = false,
    options = [], // for select
    rows = 3, // for textarea
    ...props
}) => {
    const renderInput = () => {
        if (type === 'select') {
            return (
                <select
                    id={name}
                    name={name}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    className={error ? 'error' : ''}
                    {...props}
                >
                    <option value="">{placeholder || 'Select...'}</option>
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            );
        }

        if (type === 'textarea') {
            return (
                <textarea
                    id={name}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    disabled={disabled}
                    rows={rows}
                    className={error ? 'error' : ''}
                    {...props}
                />
            );
        }

        return (
            <input
                type={type}
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                disabled={disabled}
                className={error ? 'error' : ''}
                {...props}
            />
        );
    };

    return (
        <div className="form-field">
            {label && (
                <label htmlFor={name}>
                    {label}
                    {required && <span className="required">*</span>}
                </label>
            )}
            {renderInput()}
            {error && <span className="error-message">{error}</span>}
        </div>
    );
};

export default FormField;
