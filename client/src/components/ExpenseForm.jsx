import { useEffect, useState } from 'react';
import FormField from './FormField.jsx';
import Alert from './Alert.jsx';
import { ApiError } from '../api/client.js';
import { validateExpense } from '../utils/validation.js';
import { toDateInput, todayInput } from '../utils/format.js';

const emptyForm = () => ({ title: '', amount: '', category: '', date: todayInput(), note: '' });

/**
 * Used for both creating and editing. When `expense` is set the form is in edit mode.
 * `onSubmit` receives clean values and must return a promise; server validation
 * errors are mapped back onto the matching inputs.
 */
export default function ExpenseForm({ categories, expense, onSubmit, onCancel }) {
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setValues(
      expense
        ? { title: expense.title, amount: String(expense.amount), category: expense.category, date: toDateInput(expense.date), note: expense.note || '' }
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
    <form className="card" onSubmit={submit} noValidate aria-label={expense ? 'Edit expense' : 'Add expense'}>
      <h2>{expense ? 'Edit expense' : 'Add expense'}</h2>
      <Alert onClose={() => setFormError('')}>{formError}</Alert>

      <FormField label="Title" name="title" error={errors.title}>
        <input {...inputProps('title')} maxLength={100} placeholder="e.g. Groceries" />
      </FormField>

      <div className="row">
        <FormField label="Amount (₹)" name="amount" error={errors.amount}>
          <input {...inputProps('amount')} type="number" inputMode="decimal" step="0.01" min="0.01" placeholder="0.00" />
        </FormField>
        <FormField label="Date" name="date" error={errors.date}>
          <input {...inputProps('date')} type="date" max={todayInput()} />
        </FormField>
      </div>

      <FormField label="Category" name="category" error={errors.category}>
        <select {...inputProps('category')}>
          <option value="">Choose a category</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Note (optional)" name="note" error={errors.note}>
        <textarea {...inputProps('note')} rows={2} maxLength={500} />
      </FormField>

      <div className="actions">
        {expense && (
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : expense ? 'Save changes' : 'Add expense'}
        </button>
      </div>
    </form>
  );
}
