import { monthLabel } from '../utils/format.js';
import { shiftMonth } from '../utils/month.js';

const Chevron = ({ flip }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="m15 18-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Steps through months. Months after `latest` cannot hold expenses yet, so "next" stops there. */
export default function MonthSwitcher({ month, latest, onChange }) {
  return (
    <div className="month-switcher" role="group" aria-label="Month">
      <button type="button" className="icon-btn" onClick={() => onChange(shiftMonth(month, -1))} aria-label="Previous month">
        <Chevron />
      </button>
      <span className="month-label" aria-live="polite">
        {monthLabel(month)}
      </span>
      <button
        type="button"
        className="icon-btn"
        onClick={() => onChange(shiftMonth(month, 1))}
        disabled={month >= latest}
        aria-label="Next month"
      >
        <Chevron flip />
      </button>
    </div>
  );
}
