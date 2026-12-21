// Client-side checks give instant feedback. The server re-validates everything,
// so these rules are a convenience, not a security boundary.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister({ name, email, password }) {
  const errors = {};
  if (!name || name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (!EMAIL_RE.test(email || '')) errors.email = 'Enter a valid email address';
  if (!password || password.length < 8) errors.password = 'Password must be at least 8 characters';
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) errors.password = 'Password must contain a letter and a number';
  return errors;
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (!EMAIL_RE.test(email || '')) errors.email = 'Enter a valid email address';
  if (!password) errors.password = 'Password is required';
  return errors;
}

export function validateExpense({ title, amount, category, date }, today = new Date()) {
  const errors = {};
  if (!title || !title.trim()) errors.title = 'Title is required';
  else if (title.trim().length > 100) errors.title = 'Title must be at most 100 characters';

  const n = Number(amount);
  if (amount === '' || amount === undefined || Number.isNaN(n)) errors.amount = 'Amount must be a number';
  else if (n <= 0) errors.amount = 'Amount must be greater than 0';

  if (!category) errors.category = 'Choose a category';

  if (!date) errors.date = 'Date is required';
  else if (new Date(date) > new Date(today.getTime() + 24 * 60 * 60 * 1000)) errors.date = 'Date cannot be in the future';

  return errors;
}
