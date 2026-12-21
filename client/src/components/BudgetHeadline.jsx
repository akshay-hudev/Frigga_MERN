import { useState } from 'react';
import PaceMeter from './PaceMeter.jsx';
import BudgetEditor from './BudgetEditor.jsx';
import { budgetPace, describeMonth } from '../utils/pace.js';

/** The month in one sentence: what is left, what that means per day, and the pace meter. */
export default function BudgetHeadline({ summary, month, today, onBudgetSave }) {
  const [editing, setEditing] = useState(false);

  if (!summary) {
    return (
      <section className="hero" aria-busy="true">
        <p className="hero-loading">Adding up your month…</p>
      </section>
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
    <section className="hero" aria-labelledby="hero-title">
      <h1 id="hero-title" className="hero-title">
        {headline}
      </h1>
      <p className="hero-detail">
        {detail && <span>{detail}</span>}
        {!editing && (
          <button type="button" className="link-btn" onClick={() => setEditing(true)}>
            {summary.budget ? 'Change budget' : 'Set a budget'}
          </button>
        )}
      </p>
      {editing && <BudgetEditor initial={summary.budget} onSave={save} onCancel={() => setEditing(false)} />}
      {showMeter && <PaceMeter pace={pace} today={today} />}
    </section>
  );
}
