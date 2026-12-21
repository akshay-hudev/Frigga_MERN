import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from 'cn';
import FormField from './FormField.jsx';
import Alert from './Alert.jsx';
import { ApiError } from '../api/client.js';
import { validateExpense } from '../utils/validation.js';
import { toDateInput, todayInput } from '../utils/format.js';
import { catStyle, categoryIcon } from '../lib/categories.js';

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
    <Card className={cn('rounded-2xl py-0 shadow-[0_12px_32px_rgb(0_0_0/0.3)]', expense && 'border-primary/50 shadow-[0_0_0_1px_var(--primary),0_12px_40px_rgb(91_120_255/0.2)]')}>
      <form className="grid gap-5 p-5 sm:p-6" onSubmit={submit} noValidate aria-labelledby="expense-form-title">
        <h2 id="expense-form-title" className="font-display text-base font-bold">
          {expense ? 'Edit expense' : 'Add an expense'}
        </h2>
        <Alert onClose={() => setFormError('')}>{formError}</Alert>

        <FormField label="Amount" name="amount" error={errors.amount}>
          <span
            className={cn(
              'flex items-baseline gap-2 rounded-xl border border-input bg-input/30 px-4 py-3 transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/40',
              errors.amount && 'border-destructive'
            )}
          >
            <span className="figure text-3xl font-bold text-muted-foreground" aria-hidden="true">
              ₹
            </span>
            <input
              {...inputProps('amount')}
              ref={amountRef}
              className="figure w-full min-w-0 bg-transparent text-3xl font-bold outline-none placeholder:text-white/15"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              placeholder="0.00"
            />
          </span>
        </FormField>

        <FormField label="What was it for?" name="title" error={errors.title}>
          <Input {...inputProps('title')} className="h-10" maxLength={100} placeholder="e.g. Groceries" autoComplete="off" />
        </FormField>

        <fieldset className="grid gap-2" aria-describedby={errors.category ? 'category-error' : undefined}>
          <legend className="mb-2 text-[13px] font-semibold text-muted-foreground">Category</legend>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const Icon = categoryIcon(c);
              const selected = values.category === c;
              return (
                <label
                  key={c}
                  style={catStyle(c)}
                  className={cn(
                    'relative inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border bg-input/30 px-3 text-[13px] font-semibold text-muted-foreground transition-colors hover:border-white/25 hover:text-foreground',
                    'has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50',
                    selected && 'border-(--cat) bg-[color-mix(in_srgb,var(--cat)_18%,transparent)] text-foreground'
                  )}
                >
                  <input
                    type="radio"
                    name="category"
                    value={c}
                    checked={selected}
                    onChange={change}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                  <Icon className="size-3.5 text-(--cat)" aria-hidden="true" />
                  {c}
                </label>
              );
            })}
          </div>
          {errors.category && (
            <p className="text-[13px] text-destructive" id="category-error" role="alert">
              {errors.category}
            </p>
          )}
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Date" name="date" error={errors.date}>
            <Input {...inputProps('date')} className="h-10" type="date" max={todayInput()} />
          </FormField>
          <FormField label="Note" name="note" error={errors.note}>
            <Input {...inputProps('note')} className="h-10" maxLength={500} placeholder="Optional" />
          </FormField>
        </div>

        <div className="flex gap-3">
          {expense && (
            <Button type="button" variant="outline" size="lg" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" variant="brand" size="lg" className="flex-1" disabled={submitting}>
            {submitting ? 'Saving…' : expense ? 'Save changes' : 'Add expense'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
