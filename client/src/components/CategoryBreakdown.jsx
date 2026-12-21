import { formatCurrency } from '../utils/format.js';
import { monthName } from '../utils/month.js';

/** Spending per category for the month, largest first, with bars relative to the largest. */
export default function CategoryBreakdown({ summary, month }) {
  const rows = summary?.byCategory ?? [];
  const largest = Math.max(...rows.map((r) => r.total), 1);

  return (
    <section className="panel breakdown" aria-labelledby="breakdown-title">
      <h2 id="breakdown-title" className="panel-title">
        Where it went
      </h2>
      {!summary && <p className="breakdown-empty">Loading…</p>}
      {summary && rows.length === 0 && <p className="breakdown-empty">Nothing spent in {monthName(month)} yet.</p>}
      {rows.length > 0 && (
        <ul className="breakdown-list">
          {rows.map((r) => (
            <li key={r.category} style={{ '--cat': `var(--cat-${r.category.toLowerCase()})` }}>
              <div className="breakdown-row">
                <span>{r.category}</span>
                <span className="num">{formatCurrency(r.total)}</span>
              </div>
              <div className="breakdown-track" aria-hidden="true">
                <span className="breakdown-fill" style={{ width: `${(r.total / largest) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
