// Helpers for "YYYY-MM" month strings. Months are UTC calendar months,
// the same window the API uses for the summary and the month filter.

const parse = (month) => month.split('-').map(Number);

const toMonthString = (date) => `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;

/** The month `delta` months before (negative) or after (positive) `month`. */
export const shiftMonth = (month, delta) => {
  const [year, m] = parse(month);
  return toMonthString(new Date(Date.UTC(year, m - 1 + delta, 1)));
};

export const daysInMonth = (month) => {
  const [year, m] = parse(month);
  return new Date(Date.UTC(year, m, 0)).getUTCDate();
};

/** "December" */
export const monthName = (month) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-IN', { month: 'long', timeZone: 'UTC' });

/** "Saturday, 19 December" for a YYYY-MM-DD day. */
export const dayLabel = (day) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });

/** "21 Dec" for a YYYY-MM-DD day. */
export const shortDayLabel = (day) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
