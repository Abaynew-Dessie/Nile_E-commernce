import React, { useState } from 'react';

export const Input = React.forwardRef(({ label, error, icon: Icon, type, onChange, ...props }, ref) => {
  const [isFileUploaded, setIsFileUploaded] = useState(false);

  const handleFileChange = (event) => {
    const files = event.target.files;
    setIsFileUploaded(Boolean(files && files.length > 0));

    // Send the original event back to React Hook Form's register handler
    if (onChange) {
      onChange(event);
    }
  };

  if (type === 'file') {
    return (
      <div className="input-group">
        {label && <label className="input-label">{label}</label>}
        <label 
          className={`file-upload-wrapper ${error ? 'input-error' : ''}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '0.75rem 1rem',
            border: error 
              ? '1.5px solid var(--color-error)' 
              : isFileUploaded 
                ? '1.5px solid var(--color-secondary)' 
                : '1.5px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)',
            cursor: 'pointer',
            backgroundColor: isFileUploaded ? 'rgba(197, 154, 63, 0.08)' : 'transparent',
            transition: 'var(--transition)',
            color: isFileUploaded ? 'var(--color-secondary-hover)' : 'var(--color-text-muted)',
            fontSize: '0.95rem',
            fontWeight: isFileUploaded ? '600' : 'normal',
            textAlign: 'center'
          }}
        >
          {isFileUploaded ? (
            <>
              <svg 
                width="18" 
                height="18" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="var(--color-secondary)" 
                strokeWidth="2.5" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>License uploaded successfully</span>
            </>
          ) : (
            <>
              {Icon && <Icon />}
              <span>Upload License</span>
            </>
          )}

          <input
            type="file"
            ref={ref}
            onChange={handleFileChange}
            style={{ display: 'none' }}
            {...props}
          />
        </label>
        {error && <span className="error-message">{error.message}</span>}
      </div>
    );
  }

  return (
    <div className="input-group">
      {label && <label className="input-label">{label}</label>}
      <div className="input-wrapper" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {Icon && (
          <span 
            className="input-icon" 
            style={{ 
              position: 'absolute', 
              left: '12px', 
              color: 'var(--color-text-muted)', 
              display: 'flex', 
              alignItems: 'center', 
              pointerEvents: 'none' 
            }}
          >
            <Icon />
          </span>
        )}
        <input
          type={type}
          ref={ref}
          onChange={onChange}
          className={`input-field ${error ? 'input-error' : ''}`}
          style={Icon ? { paddingLeft: '2.5rem' } : {}}
          {...props}
        />
      </div>
      {error && <span className="error-message">{error.message}</span>}
    </div>
  );
});

Input.displayName = 'Input';