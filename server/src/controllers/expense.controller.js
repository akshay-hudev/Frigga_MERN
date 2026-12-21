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

function currentMonth() {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
}

export async function listExpenses(req, res) {
  const { category, from, to, search, page, limit } = req.validated.query;

  // Always scoped to the logged-in user: one user can never read another's data.
  const filter = { user: req.user._id };
  if (category) filter.category = category;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = from;
    if (to) filter.date.$lt = nextDay(to);
  }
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

  const byCategory = await Expense.aggregate([
    { $match: { user: req.user._id, date: { $gte: start, $lt: end } } },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
    { $project: { _id: 0, category: '$_id', total: { $round: ['$total', 2] }, count: 1 } },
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
  });
}
