import { useEffect, useState } from 'react';
import FormField from './FormField.jsx';
import Alert from './Alert.jsx';
import { ApiError } from '../api/client.js';
import { validateExpense } from '../utils/validation.js';
import { toDateInput, todayInput } from '../utils/format.js';

const emptyForm = () => ({ title: '', amount: '', category: '', date: todayInput(), note: '' });

/**
 * Used for both creating and editing; when `expense` is set the form is in edit mode.
 * The amount comes first because it is what people know when they sit down to log
 * a spend. `onSubmit` receives clean values and must return a promise; server
 * validation errors are mapped back onto the matching inputs.
 */
export default function ExpenseForm({ categories, expense, onSubmit, onCancel, amountRef }) {
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setValues(
      expense
        ? {
            title: expense.title,
            amount: String(expense.amount),
            category: expense.category,
            date: toDateInput(expense.date),
            note: expense.note || '',
          }
        : emptyForm()
    );
    setErrors({});
    setFormError('');
  }, [expense]);

  const change = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((errs) => ({ ...errs, [name]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validateExpense(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    setFormError('');
    try {
      await onSubmit({ ...values, title: values.title.trim(), note: values.note.trim(), amount: Number(values.amount) });
      if (!expense) setValues(emptyForm());
    } catch (err) {
      if (err instanceof ApiError && err.details?.length) setErrors(err.fieldErrors());
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const inputProps = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: change,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form className="panel expense-form" onSubmit={submit} noValidate aria-labelledby="expense-form-title">
      <h2 id="expense-form-title" className="panel-title">
        {expense ? 'Edit expense' : 'Add an expense'}
      </h2>
      <Alert onClose={() => setFormError('')}>{formError}</Alert>

      <FormField label="Amount" name="amount" error={errors.amount} className="amount-field">
        <span className="amount-input">
          <span className="amount-currency" aria-hidden="true">
            ₹
          </span>
          <input {...inputProps('amount')} ref={amountRef} type="number" inputMode="decimal" step="0.01" min="0.01" placeholder="0.00" />
        </span>
      </FormField>

      <FormField label="What was it for?" name="title" error={errors.title}>
        <input {...inputProps('title')} className="control" maxLength={100} placeholder="e.g. Groceries" autoComplete="off" />
      </FormField>

      <fieldset className="field" aria-describedby={errors.category ? 'category-error' : undefined}>
        <legend>Category</legend>
        <div className="chips">
          {categories.map((c) => (
            <label
              key={c}
              className={`chip${values.category === c ? ' is-selected' : ''}`}
              style={{ '--cat': `var(--cat-${c.toLowerCase()})` }}
            >
              <input type="radio" name="category" value={c} checked={values.category === c} onChange={change} />
              <span className="chip-dot" aria-hidden="true" />
              {c}
            </label>
          ))}
        </div>
        {errors.category && (
          <small className="field-error-text" id="category-error" role="alert">
            {errors.category}
          </small>
        )}
      </fieldset>

      <div className="field-row">
        <FormField label="Date" name="date" error={errors.date}>
          <input {...inputProps('date')} className="control" type="date" max={todayInput()} />
        </FormField>
        <FormField label="Note" name="note" error={errors.note}>
          <input {...inputProps('note')} className="control" maxLength={500} placeholder="Optional" />
        </FormField>
      </div>

      <div className="form-actions">
        {expense && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary btn-grow" disabled={submitting}>
          {submitting ? 'Saving…' : expense ? 'Save changes' : 'Add expense'}
        </button>
      </div>
    </form>
  );
}
