import { formatAmount, formatCurrency } from '../utils/format.js';
import { monthName } from '../utils/month.js';

const R = 70;
const STROKE = 22;
const C = 2 * Math.PI * R;
const GAP = 3; // px of empty ring between segments

/** Spending per category for the month: a donut with the total in the middle, and a legend largest first. */
export default function CategoryBreakdown({ summary, month }) {
  const rows = summary?.byCategory ?? [];
  const total = rows.reduce((sum, r) => sum + r.total, 0);
  let offset = 0;

  return (
    <section className="panel breakdown" aria-labelledby="breakdown-title">
      <h2 id="breakdown-title" className="panel-title">
        Where it went
      </h2>
      {!summary && <p className="breakdown-empty">Loading…</p>}
      {summary && rows.length === 0 && <p className="breakdown-empty">Nothing spent in {monthName(month)} yet.</p>}
      {rows.length > 0 && (
        <div className="breakdown-body">
          <div className="donut">
            <svg viewBox="0 0 180 180" role="img" aria-label={`Spending by category in ${monthName(month)}`}>
              <circle className="donut-track" cx="90" cy="90" r={R} strokeWidth={STROKE} fill="none" />
              {rows.map((r) => {
                const len = (r.total / total) * C;
                const dash = Math.max(len - (rows.length > 1 ? GAP : 0), 0.5);
                const seg = (
                  <circle
                    key={r.category}
                    cx="90"
                    cy="90"
                    r={R}
                    fill="none"
                    strokeWidth={STROKE}
                    stroke={`var(--cat-${r.category.toLowerCase()})`}
                    strokeDasharray={`${dash} ${C - dash}`}
                    strokeDashoffset={-offset}
                    transform="rotate(-90 90 90)"
                  />
                );
                offset += len;
                return seg;
              })}
            </svg>
            <div className="donut-center">
              <span className="donut-total">{formatAmount(total)}</span>
              <span className="donut-label">total</span>
            </div>
          </div>
          <ul className="breakdown-list">
            {rows.map((r) => (
              <li key={r.category} style={{ '--cat': `var(--cat-${r.category.toLowerCase()})` }}>
                <span className="cat-dot" aria-hidden="true" />
                <span className="breakdown-name">{r.category}</span>
                <span className="breakdown-pct">{Math.round((r.total / total) * 100)}%</span>
                <span className="num">{formatCurrency(r.total)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
