import { daysInMonth } from './month.js';

const round2 = (n) => Math.round(n * 100) / 100;

/**
 * One point per day of `month` for the spending chart:
 * - `spent`: that day's total,
 * - `total`: the running total up to and including that day, or null for days that
 *   haven't happened yet (so the line stops at today),
 * - `pace`: where an even spread of the budget would be by the end of that day,
 *   or null when there is no budget.
 * `byDay` is the summary's [{ date: 'YYYY-MM-DD', total }]; `today` is YYYY-MM-DD.
 */
export function spendingSeries({ byDay = [], budget = 0 }, month, today) {
  const days = daysInMonth(month);
  const thisMonth = today.slice(0, 7);
  const lastDay = month === thisMonth ? Number(today.slice(8, 10)) : month < thisMonth ? days : 0;
  const totals = new Map(byDay.map((d) => [d.date, d.total]));

  let running = 0;
  return Array.from({ length: days }, (_, i) => {
    const day = i + 1;
    const date = `${month}-${String(day).padStart(2, '0')}`;
    const spent = totals.get(date) ?? 0;
    running += spent;
    return {
      day,
      date,
      spent,
      total: day <= lastDay ? round2(running) : null,
      pace: budget ? round2((budget * day) / days) : null,
    };
  });
}

/** ₹12k, ₹500: short labels for a chart axis. */
export const compactRupees = (n) => (n >= 1000 ? `₹${Math.round(n / 100) / 10}k` : `₹${Math.round(n)}`);
