const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const wholeCurrency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

/** ₹1,450.00 — for columns of amounts, where every value keeps its paise so they line up. */
export const formatCurrency = (n) => currency.format(n || 0);

/** ₹25,000 or ₹4,531.50 — for sentences: paise are shown only when there are some. */
export const formatAmount = (n) => {
  const value = Math.round((n || 0) * 100) / 100;
  return (Number.isInteger(value) ? wholeCurrency : currency).format(value);
};

/** ₹412 — a rounded figure for estimates such as "about ₹412 a day". */
export const formatRounded = (n) => wholeCurrency.format(Math.round(n || 0));

export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** YYYY-MM-DD for <input type="date">, in UTC to match how dates are stored. */
export const toDateInput = (value) => new Date(value).toISOString().slice(0, 10);

/** Today's date on the user's own calendar, as YYYY-MM-DD. */
export const todayInput = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

export const currentMonth = () => todayInput().slice(0, 7);

/** "December 2026" */
export const monthLabel = (month) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
