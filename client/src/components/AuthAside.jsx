import Brand from './Brand.jsx';
import { formatRounded, todayInput } from '../utils/format.js';
import { budgetPace, describeMonth } from '../utils/pace.js';
import { categoryColor } from '../lib/categories.js';

// A worked example on the sign-in pages, dated to the real current month.
const SAMPLE = { budget: 25000, total: 20468.5, count: 10 };
const CATS = [
  ['Housing', 44],
  ['Food', 19],
  ['Shopping', 15],
  ['Other', 22],
];
// A running-total curve and the even-pace line, drawn in a 300×110 box.
const CURVE = 'M0 86 C30 84 34 52 60 50 S96 44 112 42 S150 36 168 30 S210 22 228 18';
const PACE = 'M0 104 L300 6';

export default function AuthAside() {
  const today = todayInput();
  const month = today.slice(0, 7);
  const pace = budgetPace({ month, budget: SAMPLE.budget, spent: SAMPLE.total }, today);
  const { headline } = describeMonth(pace, SAMPLE, month);

  return (
    <aside className="relative hidden flex-col justify-between gap-10 overflow-hidden border-r bg-[#0a0f1d] p-10 lg:flex">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_420px_at_20%_110%,rgb(139_124_255/0.28),transparent_60%),radial-gradient(600px_400px_at_100%_0%,rgb(61_214_245/0.14),transparent_60%)]"
        aria-hidden="true"
      />
      <Brand className="relative" />

      <div className="relative grid max-w-xl gap-5">
        <p className="text-sheen font-display text-4xl leading-[1.08] font-bold tracking-tight xl:text-[46px]">
          Know what&rsquo;s left before the month runs out.
        </p>
        <p className="max-w-[46ch] text-base leading-relaxed text-muted-foreground">
          Log what you spend in seconds. SpendWise keeps a running total against your budget and shows where the money went.
        </p>

        <figure
          className="glow-card mt-4 grid gap-4 rounded-2xl border border-primary/35 p-6 [transform:perspective(1200px)_rotateX(4deg)_rotateY(-6deg)]"
          aria-hidden="true"
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-muted-foreground">This month</span>
            <span className="rounded-full bg-warning/15 px-2.5 py-0.5 text-xs font-bold text-warning">{pace.usedPct}% used</span>
          </div>
          <p className="font-display text-xl leading-7 font-bold tracking-tight">{headline}</p>
          <svg viewBox="0 0 300 110" className="h-auto w-full overflow-visible">
            <defs>
              <linearGradient id="aside-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b7cff" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#8b7cff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={PACE} stroke="#3dd6f5" strokeWidth="1.5" strokeDasharray="6 5" fill="none" />
            <path d={`${CURVE} L228 110 L0 110 Z`} fill="url(#aside-fill)" />
            <path d={CURVE} stroke="#a596ff" strokeWidth="2.5" fill="none" style={{ filter: 'drop-shadow(0 0 8px rgb(139 124 255 / 0.7))' }} />
            <circle cx="228" cy="18" r="5" fill="#fff" stroke="#8b7cff" strokeWidth="3" />
          </svg>
          <div className="flex flex-wrap gap-3 text-xs font-semibold text-muted-foreground">
            {CATS.map(([c, pct]) => (
              <span key={c} className="flex items-center gap-1.5">
                <i className="size-2 rounded-full" style={{ background: categoryColor(c) }} /> {c} {pct}%
              </span>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3 border-t border-white/8 pt-4">
            {[
              ['Spent', formatRounded(SAMPLE.total)],
              ['Budget', formatRounded(SAMPLE.budget)],
              ['Per day', pace.perDay ? formatRounded(pace.perDay) : '—'],
            ].map(([label, value]) => (
              <span key={label} className="figure text-lg font-bold">
                <small className="block font-sans text-xs font-semibold text-faint">{label}</small>
                {value}
              </span>
            ))}
          </div>
        </figure>
      </div>

      <p className="relative text-[13px] text-faint">Your expenses are private to your account.</p>
    </aside>
  );
}
