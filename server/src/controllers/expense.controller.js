import { Expense } from '../models/Expense.js';
import { ApiError } from '../utils/ApiError.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Start (inclusive) and end (exclusive) of a YYYY-MM month in UTC. */
function monthRange(month) {
  const [year, m] = month.split('-').map(Number);
  return { start: new Date(Date.UTC(year, m - 1, 1)), end: new Date(Date.UTC(year, m, 1)) };
}

/** Start of the UTC day after `date`, so a "to" date includes that whole day. */
function nextDay(date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1));
}

/** Date window for the list: a whole month (same window as the summary) or a from/to range. */
function dateFilter({ month, from, to }) {
  if (month) {
    const { start, end } = monthRange(month);
    return { $gte: start, $lt: end };
  }
  if (!from && !to) return null;
  const range = {};
  if (from) range.$gte = from;
  if (to) range.$lt = nextDay(to);
  return range;
}

function currentMonth() {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
}

export async function listExpenses(req, res) {
  const { category, month, from, to, search, page, limit } = req.validated.query;

  // Always scoped to the logged-in user: one user can never read another's data.
  const filter = { user: req.user._id };
  if (category) filter.category = category;
  const date = dateFilter({ month, from, to });
  if (date) filter.date = date;
  if (search) filter.title = { $regex: escapeRegex(search), $options: 'i' };

  const [items, total] = await Promise.all([
    Expense.find(filter).sort({ date: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Expense.countDocuments(filter),
  ]);

  res.json({ items, page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) });
}

export async function getExpense(req, res) {
  const expense = await Expense.findOne({ _id: req.validated.params.id, user: req.user._id });
  if (!expense) throw ApiError.notFound('Expense not found');
  res.json(expense);
}

export async function createExpense(req, res) {
  const expense = await Expense.create({ ...req.validated.body, user: req.user._id });
  res.status(201).json(expense);
}

export async function updateExpense(req, res) {
  const expense = await Expense.findOneAndUpdate(
    { _id: req.validated.params.id, user: req.user._id },
    { $set: req.validated.body },
    { returnDocument: 'after', runValidators: true }
  );
  if (!expense) throw ApiError.notFound('Expense not found');
  res.json(expense);
}

export async function deleteExpense(req, res) {
  const result = await Expense.deleteOne({ _id: req.validated.params.id, user: req.user._id });
  if (result.deletedCount === 0) throw ApiError.notFound('Expense not found');
  res.status(204).end();
}

export async function getSummary(req, res) {
  const month = req.validated.query.month || currentMonth();
  const { start, end } = monthRange(month);

  const match = { $match: { user: req.user._id, date: { $gte: start, $lt: end } } };
  const [byCategory, byDay] = await Promise.all([
    Expense.aggregate([
      match,
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
      { $project: { _id: 0, category: '$_id', total: { $round: ['$total', 2] }, count: 1 } },
    ]),
    // Daily totals for the spending chart; dates are stored as UTC calendar days.
    Expense.aggregate([
      match,
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date', timezone: 'UTC' } }, total: { $sum: '$amount' } } },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: '$_id', total: { $round: ['$total', 2] } } },
    ]),
  ]);

  const total = Math.round(byCategory.reduce((sum, c) => sum + c.total, 0) * 100) / 100;
  const budget = req.user.monthlyBudget || 0;

  res.json({
    month,
    total,
    count: byCategory.reduce((sum, c) => sum + c.count, 0),
    budget,
    remaining: budget ? Math.round((budget - total) * 100) / 100 : null,
    overBudget: budget > 0 && total > budget,
    byCategory,
    byDay,
  });
}
