export default function FormField({ label, name, error, children, hint }) {
  return (
    <div className={`field ${error ? 'field-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      {children}
      {error ? (
        <small className="error-text" id={`${name}-error`} role="alert">
          {error}
        </small>
      ) : (
        hint && <small className="muted">{hint}</small>
      )}
    </div>
  );
}
