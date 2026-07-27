import React from 'react';

export const Select = React.forwardRef(({ label, options, error, ...props }, ref) => {
  return (
    <div className="input-group">
      {label && <label className="input-label">{label}</label>}
      <select
        ref={ref}
        className={`input-field ${error ? 'input-error' : ''}`}
        {...props}
      >
        <option value="">Select Gender</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="error-message">{error.message}</span>}
    </div>
  );
});

Select.displayName = 'Select';