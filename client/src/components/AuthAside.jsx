import Brand from './Brand.jsx';
import { todayInput } from '../utils/format.js';
import { budgetPace, describeMonth } from '../utils/pace.js';

// A worked example on the sign-in pages, dated to the real current month.
const SAMPLE = { budget: 25000, total: 20468.5, count: 10 };

export default function AuthAside() {
  const today = todayInput();
  const month = today.slice(0, 7);
  const pace = budgetPace({ month, budget: SAMPLE.budget, spent: SAMPLE.total }, today);
  const { headline } = describeMonth(pace, SAMPLE, month);

  return (
    <aside className="auth-aside">
      <Brand inverse />
      <div className="auth-pitch">
        <p className="auth-display">Know what&rsquo;s left before the month runs out.</p>
        <figure className="sample-card">
          <p className="sample-headline">{headline}</p>
          <div className="sample-track" aria-hidden="true">
            <span style={{ width: `${Math.min(pace.usedPct, 100)}%` }} />
          </div>
          <figcaption>Log what you spend; SpendWise keeps the month&rsquo;s running total against your budget.</figcaption>
        </figure>
      </div>
      <p className="auth-foot">Your expenses are private to your account.</p>
    </aside>
  );
}
