/** Label, control and message for one input. The control should use `${name}-error` / `${name}-hint` in aria-describedby. */
export default function FormField({ label, name, error, hint, className = '', children }) {
  return (
    <div className={['field', error && 'has-error', className].filter(Boolean).join(' ')}>
      <label htmlFor={name}>{label}</label>
      {children}
      {error ? (
        <small className="field-error-text" id={`${name}-error`} role="alert">
          {error}
        </small>
      ) : (
        hint && (
          <small className="field-hint" id={`${name}-hint`}>
            {hint}
          </small>
        )
      )}
    </div>
  );
}
