/** Label + input wrapper that shows validation errors consistently. */
export default function FormField({ label, htmlFor, error, hint, required = false, children }) {
  return (
    <div className={`form-field ${error ? 'has-error' : ''}`}>
      {label && (
        <label htmlFor={htmlFor} className="form-label">
          {label}
          {required && <span className="required-mark"> *</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="form-hint">{hint}</p>
      )}
    </div>
  );
}
