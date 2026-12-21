import { useState } from 'react';
import { formatAmount, formatRounded } from '../utils/format.js';
import { daysInMonth, monthName, shortDayLabel } from '../utils/month.js';

const W = 720;
const H = 220;
const PAD = { top: 16, right: 8, bottom: 26, left: 44 };

/** A rounded "nice" ceiling for the y axis: 1, 2 or 5 times a power of ten. */
function niceCeil(n) {
  if (n <= 0) return 100;
  const p = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 5, 10].map((m) => m * p).find((v) => v >= n);
}

/**
 * Spending per day for the month as bars, with the budget's even daily share as a dashed
 * line. Hovering or focusing a bar shows that day's total.
 */
export default function SpendingChart({ summary, month, today }) {
  const [active, setActive] = useState(null);
  const days = daysInMonth(month);
  const totals = new Map((summary?.byDay ?? []).map((d) => [d.date, d.total]));
  const series = Array.from({ length: days }, (_, i) => {
    const date = `${month}-${String(i + 1).padStart(2, '0')}`;
    return { date, day: i + 1, total: totals.get(date) ?? 0 };
  });

  const dailyBudget = summary?.budget ? summary.budget / days : 0;
  const peak = Math.max(...series.map((s) => s.total), dailyBudget);
  const yMax = niceCeil(peak * 1.1);
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const slot = innerW / days;
  const barW = Math.max(3, slot * 0.62);
  const y = (v) => PAD.top + innerH - (v / yMax) * innerH;
  const ticks = [0, yMax / 2, yMax];
  const isCurrent = today.slice(0, 7) === month;
  const busiest = series.reduce((a, b) => (b.total > a.total ? b : a), series[0]);
  const shown = active ?? (busiest.total > 0 ? busiest : null);

  return (
    <section className="panel chart-panel" id="activity" aria-labelledby="chart-title">
      <div className="panel-head">
        <div>
          <h2 id="chart-title" className="panel-title">
            Daily spending
          </h2>
          <p className="panel-sub">
            {summary ? `${monthName(month)}, day by day` : 'Loading…'}
            {dailyBudget > 0 && <span className="legend-line"> · dashed line = budget per day ({formatRounded(dailyBudget)})</span>}
          </p>
        </div>
        {shown && (
          <p className="chart-readout" aria-live="polite">
            <span>{active ? shortDayLabel(shown.date) : `Busiest: ${shortDayLabel(shown.date)}`}</span>
            <strong>{formatAmount(shown.total)}</strong>
          </p>
        )}
      </div>

      <svg
        className="chart"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Bar chart of spending per day in ${monthName(month)}`}
        onMouseLeave={() => setActive(null)}
      >
        <defs>
          <linearGradient id="bar-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-a)" />
            <stop offset="100%" stopColor="var(--chart-b)" />
          </linearGradient>
        </defs>

        {ticks.map((t) => (
          <g key={t}>
            <line className="chart-grid" x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} />
            <text className="chart-axis" x={PAD.left - 8} y={y(t) + 4} textAnchor="end">
              {t >= 1000 ? `${Math.round(t / 100) / 10}k` : Math.round(t)}
            </text>
          </g>
        ))}

        {series.map((s, i) => {
          const x = PAD.left + i * slot + (slot - barW) / 2;
          const h = Math.max(s.total > 0 ? 3 : 0, innerH - (y(s.total) - PAD.top));
          const future = isCurrent && s.date > today;
          return (
            <g key={s.date} className={`chart-day${active?.date === s.date ? ' is-active' : ''}${future ? ' is-future' : ''}`}>
              <rect
                className="chart-hit"
                x={PAD.left + i * slot}
                y={PAD.top}
                width={slot}
                height={innerH}
                onMouseEnter={() => setActive(s)}
                tabIndex={s.total > 0 ? 0 : -1}
                onFocus={() => setActive(s)}
                onBlur={() => setActive(null)}
                aria-label={`${shortDayLabel(s.date)}: ${formatAmount(s.total)}`}
              />
              {s.total > 0 && <rect className="chart-bar" x={x} y={PAD.top + innerH - h} width={barW} height={h} rx={Math.min(4, barW / 2)} />}
              {(s.day === 1 || s.day % 5 === 0) && (
                <text className="chart-axis" x={x + barW / 2} y={H - 8} textAnchor="middle">
                  {s.day}
                </text>
              )}
            </g>
          );
        })}

        {dailyBudget > 0 && <line className="chart-budget" x1={PAD.left} x2={W - PAD.right} y1={y(dailyBudget)} y2={y(dailyBudget)} />}
      </svg>
    </section>
  );
}
