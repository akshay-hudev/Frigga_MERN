import { useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import PaceMeter from './PaceMeter.jsx';
import BudgetEditor from './BudgetEditor.jsx';
import { budgetPace, describeMonth } from '../utils/pace.js';

/** The month in one sentence: what is left, what that means per day, and the pace meter. */
export default function BudgetHeadline({ summary, month, today, onBudgetSave }) {
  const [editing, setEditing] = useState(false);

  if (!summary) {
    return (
      <div className="flex flex-col justify-center gap-4" aria-busy="true">
        <span className="sr-only">Adding up your month…</span>
        <Skeleton className="h-10 w-4/5 bg-white/8" />
        <Skeleton className="h-10 w-3/5 bg-white/8" />
        <Skeleton className="h-4 w-2/3 bg-white/8" />
        <Skeleton className="mt-4 h-2.5 w-full bg-white/8" />
      </div>
    );
  }

  const pace = budgetPace({ month, budget: summary.budget, spent: summary.total }, today);
  const { headline, detail } = describeMonth(pace, summary, month);
  // A finished month with nothing logged has no pace to show.
  const showMeter = pace.hasBudget && pace.timing !== 'future' && !(pace.timing === 'past' && summary.count === 0);
  const save = async (amount) => {
    await onBudgetSave(amount);
    setEditing(false);
  };

  return (
    <div className="flex flex-col justify-center gap-5">
      <h1 id="hero-title" className="text-sheen max-w-[20ch] font-display text-3xl leading-[1.12] font-bold tracking-tight text-balance md:text-[42px]">
        {headline}
      </h1>
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[15px] text-muted-foreground">
        {detail && <span>{detail}</span>}
        {!editing && (
          <button type="button" className="font-semibold text-primary underline-offset-4 hover:underline" onClick={() => setEditing(true)}>
            {summary.budget ? 'Change budget' : 'Set a budget'}
          </button>
        )}
      </p>
      {editing && <BudgetEditor initial={summary.budget} onSave={save} onCancel={() => setEditing(false)} />}
      {showMeter && <PaceMeter pace={pace} today={today} />}
    </div>
  );
}
