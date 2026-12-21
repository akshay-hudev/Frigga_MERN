import Brand from './Brand.jsx';
import { todayInput, formatRounded } from '../utils/format.js';
import { budgetPace, describeMonth } from '../utils/pace.js';

// A worked example on the sign-in pages, dated to the real current month.
const SAMPLE = { budget: 25000, total: 20468.5, count: 10 };
const BARS = [30, 52, 18, 64, 40, 88, 26, 47, 70, 35, 58, 22, 80, 44];
const CATS = [
  ['Housing', 44],
  ['Food', 19],
  ['Shopping', 15],
  ['Other', 22],
];

export default function AuthAside() {
  const today = todayInput();
  const month = today.slice(0, 7);
  const pace = budgetPace({ month, budget: SAMPLE.budget, spent: SAMPLE.total }, today);
  const { headline } = describeMonth(pace, SAMPLE, month);

  return (
    <aside className="auth-aside">
      <Brand />
      <div className="auth-pitch">
        <p className="auth-display">Know what&rsquo;s left before the month runs out.</p>
        <p className="auth-lede">Log what you spend in seconds. SpendWise keeps a running total against your budget and shows where the money went.</p>

        <figure className="preview" aria-hidden="true">
          <div className="preview-top">
            <span className="preview-label">This month</span>
            <span className="preview-chip">{pace.usedPct}% used</span>
          </div>
          <p className="preview-headline">{headline}</p>
          <div className="preview-track">
            <span style={{ width: `${Math.min(pace.usedPct, 100)}%` }} />
          </div>
          <div className="preview-bars">
            {BARS.map((h, i) => (
              <span key={i} style={{ height: `${h}%` }} />
            ))}
          </div>
          <div className="preview-cats">
            {CATS.map(([c, pct]) => (
              <span key={c} style={{ '--cat': `var(--cat-${c.toLowerCase()})` }}>
                <i /> {c} {pct}%
              </span>
            ))}
          </div>
          <div className="preview-stats">
            <span>
              <small>Spent</small>
              {formatRounded(SAMPLE.total)}
            </span>
            <span>
              <small>Budget</small>
              {formatRounded(SAMPLE.budget)}
            </span>
            <span>
              <small>Per day</small>
              {pace.perDay ? formatRounded(pace.perDay) : '—'}
            </span>
          </div>
        </figure>
      </div>
      <p className="auth-foot">Your expenses are private to your account.</p>
    </aside>
  );
}
