import { cn } from 'cn';
import { shortDayLabel } from '../utils/month.js';

const STATUS_TEXT = {
  'on-track': 'on track for the month',
  ahead: 'ahead of the calendar',
  over: 'over budget',
};

// Bar colour per status: green on track, amber ahead of the calendar, red over budget.
const TONE = {
  'on-track': 'text-positive',
  ahead: 'text-warning',
  over: 'text-destructive',
};

/**
 * Budget used (the bar) against time gone (the marker). The bar turns amber when
 * spending runs ahead of the calendar and red once the budget is exceeded.
 */
export default function PaceMeter({ pace, today }) {
  const used = Math.min(pace.usedPct, 100);
  const current = pace.timing === 'current';
  const status = current || pace.status === 'over' ? `, ${STATUS_TEXT[pace.status]}` : '';

  return (
    <div className={cn('grid gap-2', TONE[pace.status])}>
      <div
        className="relative h-2.5 rounded-full bg-white/8"
        role="meter"
        aria-label="Budget used"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={used}
        aria-valuetext={`${pace.usedPct}% of the budget used`}
      >
        <span
          className="absolute inset-y-0 left-0 rounded-full bg-current shadow-[0_0_16px_currentColor] transition-[width] duration-700"
          style={{ width: `${used}%` }}
        />
        {current && (
          <span
            className="absolute -inset-y-1.5 w-[3px] -translate-x-1/2 rounded-full bg-white shadow-[0_0_10px_rgb(255_255_255/0.7)]"
            style={{ left: `${pace.monthPct}%` }}
            aria-hidden="true"
          />
        )}
      </div>
      <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-[13px]">
        <span className="font-bold">
          {pace.usedPct}% of the budget used{status}
        </span>
        {current && (
          <span className="text-muted-foreground">
            Today, {shortDayLabel(today)}: {pace.monthPct}% of the month
          </span>
        )}
      </div>
    </div>
  );
}
