import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { cn } from 'cn';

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
    <form className="grid gap-2" onSubmit={submit} noValidate>
      <Label htmlFor="budget" className="text-[13px] font-semibold text-muted-foreground">
        Monthly budget
      </Label>
      <div className="flex flex-wrap gap-2">
        <span
          className={cn(
            'flex h-10 items-center gap-2 rounded-lg border bg-background/60 px-3 text-muted-foreground focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/40',
            error && 'border-destructive'
          )}
        >
          <span aria-hidden="true">₹</span>
          <input
            id="budget"
            className="figure w-36 bg-transparent font-semibold text-foreground outline-none"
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
        <Button type="submit" variant="brand" size="lg" disabled={saving}>
          {saving ? 'Saving…' : 'Save budget'}
        </Button>
        <Button type="button" variant="outline" size="lg" onClick={onCancel}>
          Cancel
        </Button>
      </div>
      {error ? (
        <p className="text-[13px] text-destructive" id="budget-error" role="alert">
          {error}
        </p>
      ) : (
        <p className="text-[13px] text-faint" id="budget-hint">
          Set it to 0 to turn the budget off.
        </p>
      )}
    </form>
  );
}
