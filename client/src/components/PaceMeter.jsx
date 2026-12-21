import { shortDayLabel } from '../utils/month.js';

const STATUS_TEXT = {
  'on-track': 'on track for the month',
  ahead: 'ahead of the calendar',
  over: 'over budget',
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
    <div className={`pace pace-${pace.status}`}>
      <div
        className="pace-track"
        role="meter"
        aria-label="Budget used"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={used}
        aria-valuetext={`${pace.usedPct}% of the budget used`}
      >
        <span className="pace-fill" style={{ width: `${used}%` }} />
        {current && <span className="pace-marker" style={{ left: `${pace.monthPct}%` }} aria-hidden="true" />}
      </div>
      <div className="pace-captions">
        <span className="pace-status">
          {pace.usedPct}% of the budget used{status}
        </span>
        {current && (
          <span>
            Today, {shortDayLabel(today)}: {pace.monthPct}% of the month
          </span>
        )}
      </div>
    </div>
  );
}
