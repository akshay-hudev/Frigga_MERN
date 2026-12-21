import { useState } from 'react';

/** Inline form for the monthly budget. 0 turns the budget off. */
export default function BudgetEditor({ initial, onSave, onCancel }) {
  const [value, setValue] = useState(initial ? String(initial) : '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const amount = Number(value);
    if (value.trim() === '' || Number.isNaN(amount) || amount < 0) {
      setError('Enter 0 or a positive amount');
      return;
    }
    setSaving(true);
    try {
      await onSave(amount);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <form className="budget-editor" onSubmit={submit} noValidate>
      <label htmlFor="budget">Monthly budget</label>
      <div className="budget-editor-row">
        <span className={`money-input${error ? ' has-error' : ''}`}>
          <span aria-hidden="true">₹</span>
          <input
            id="budget"
            type="number"
            inputMode="decimal"
            min="0"
            step="100"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError('');
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'budget-error' : 'budget-hint'}
            autoFocus
          />
        </span>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save budget'}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
      {error ? (
        <small className="field-error-text" id="budget-error" role="alert">
          {error}
        </small>
      ) : (
        <small className="field-hint" id="budget-hint">
          Set it to 0 to turn the budget off.
        </small>
      )}
    </form>
  );
}
