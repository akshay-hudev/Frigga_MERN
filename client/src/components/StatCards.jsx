import Icon from './Icon.jsx';
import { formatAmount, formatRounded } from '../utils/format.js';
import { budgetPace } from '../utils/pace.js';
import { monthName } from '../utils/month.js';

/** Caption under the Left card: past months read in the past tense. */
function leftNote(pace, over, month) {
  if (!pace.hasBudget) return 'No budget set';
  if (over) return 'Spending is past the budget';
  return pace.timing === 'past' ? `Unspent in ${monthName(month)}` : 'Still available this month';
}

/** Four headline numbers for the month: spent, left, daily allowance and how many expenses. */
export default function StatCards({ summary, month, today }) {
  if (!summary) {
    return (
      <div className="stats" aria-busy="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="stat is-loading" />
        ))}
      </div>
    );
  }

  const pace = budgetPace({ month, budget: summary.budget, spent: summary.total }, today);
  const biggest = summary.byCategory[0];
  const over = pace.hasBudget && pace.remaining < 0;

  const cards = [
    {
      icon: 'wallet',
      label: 'Spent',
      value: formatAmount(summary.total),
      note: pace.hasBudget ? `${pace.usedPct}% of ${formatRounded(summary.budget)}` : `in ${monthName(month)}`,
      tone: 'violet',
    },
    {
      icon: 'trend',
      label: over ? 'Over budget' : 'Left',
      value: pace.hasBudget ? formatAmount(Math.abs(pace.remaining)) : '—',
      note: leftNote(pace, over, month),
      tone: over ? 'red' : 'mint',
    },
    {
      icon: 'calendar',
      label: 'Per day',
      value: pace.perDay ? formatRounded(pace.perDay) : '—',
      note: pace.perDay ? `for the ${pace.daysLeft} days left` : pace.timing === 'past' ? 'Month is over' : 'Nothing left to spread',
      tone: 'cyan',
    },
    {
      icon: 'receipt',
      label: 'Expenses',
      value: String(summary.count),
      note: biggest ? `Most on ${biggest.category}` : 'Nothing logged yet',
      tone: 'amber',
    },
  ];

  return (
    <div className="stats">
      {cards.map((c) => (
        <div key={c.label} className={`stat tone-${c.tone}`}>
          <span className="stat-icon">
            <Icon name={c.icon} />
          </span>
          <span className="stat-label">{c.label}</span>
          <span className="stat-value">{c.value}</span>
          <span className="stat-note">{c.note}</span>
        </div>
      ))}
    </div>
  );
}
