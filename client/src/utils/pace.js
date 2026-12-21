import { daysInMonth, monthName } from './month.js';
import { formatAmount, formatRounded } from './format.js';

/**
 * How a month is going against the monthly budget.
 *
 * `today` is the user's local date as YYYY-MM-DD. In the current month the
 * days left include today, so on the last day of the month `daysLeft` is 1.
 * Percentages are rounded, and `status` compares the rounded values, so the
 * numbers on screen always agree with the colour of the meter.
 */
export function budgetPace({ month, budget, spent }, today) {
  const thisMonth = today.slice(0, 7);
  const timing = month === thisMonth ? 'current' : month < thisMonth ? 'past' : 'future';
  const totalDays = daysInMonth(month);
  const dayOfMonth = { current: Number(today.slice(8, 10)), past: totalDays, future: 0 }[timing];
  const daysLeft = { current: totalDays - dayOfMonth + 1, past: 0, future: totalDays }[timing];
  const monthPct = Math.round((dayOfMonth / totalDays) * 100);
  const base = { timing, totalDays, dayOfMonth, daysLeft, monthPct };

  if (!budget) {
    return { ...base, hasBudget: false, status: 'no-budget', usedPct: null, remaining: null, perDay: null };
  }

  const remaining = Math.round((budget - spent) * 100) / 100;
  const usedPct = Math.round((spent / budget) * 100);
  let status = 'on-track';
  if (spent > budget) status = 'over';
  else if (timing === 'current' && usedPct > monthPct) status = 'ahead';

  const perDay = timing === 'current' && remaining > 0 ? remaining / daysLeft : null;
  return { ...base, hasBudget: true, status, usedPct, remaining, perDay };
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** The sentence at the top of the dashboard, and the line under it. */
export function describeMonth(pace, { total, budget, count }, month) {
  const name = monthName(month);

  if (pace.timing === 'future') return { headline: `${name} hasn't started yet.`, detail: '' };

  if (pace.timing === 'past') {
    if (count === 0) return { headline: `Nothing was logged in ${name}.`, detail: '' };
    if (!pace.hasBudget) {
      return { headline: `You spent ${formatAmount(total)} in ${name}.`, detail: `${plural(count, 'expense')} logged.` };
    }
    return {
      headline:
        pace.status === 'over'
          ? `${name} ended ${formatAmount(-pace.remaining)} over budget.`
          : `${name} ended ${formatAmount(pace.remaining)} under budget.`,
      detail: `You spent ${formatAmount(total)} against your current ${formatAmount(budget)} budget.`,
    };
  }

  // The current month.
  if (!pace.hasBudget) {
    return {
      headline: `You've spent ${formatAmount(total)} so far in ${name}.`,
      detail: 'Add a monthly budget to see what is left for each remaining day.',
    };
  }

  const spentLine = `You've spent ${formatAmount(total)} of your ${formatAmount(budget)} budget.`;
  const days =
    pace.daysLeft === 1
      ? `the last day of ${name}`
      : pace.daysLeft === pace.totalDays
        ? `all ${pace.daysLeft} days of ${name}`
        : `the last ${pace.daysLeft} days of ${name}`;

  if (pace.status === 'over') {
    const over = formatAmount(-pace.remaining);
    return {
      headline:
        pace.daysLeft === 1
          ? `${over} over budget on the last day of ${name}.`
          : `${over} over budget, with ${pace.daysLeft} days of ${name} still to go.`,
      detail: spentLine,
    };
  }
  if (pace.remaining === 0) {
    return { headline: `Your budget is used up, with ${days} still to go.`, detail: spentLine };
  }
  return {
    headline: `${formatAmount(pace.remaining)} left for ${days}.`,
    detail: `That's about ${formatRounded(pace.perDay)} a day. ${spentLine}`,
  };
}
