import { z } from 'zod';
import { CATEGORIES } from '../utils/categories.js';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// Query strings only: values arrive as text, so coercion is safe here.
const validDate = z.coerce
  .date({ error: 'Enter a valid date' })
  .refine((d) => !Number.isNaN(d.getTime()), 'Enter a valid date');

/** A calendar month such as 2026-12. */
const monthString = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must be in YYYY-MM format');

export const objectIdParam = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid expense id'),
});

const MIN_EXPENSE_DATE = new Date(Date.UTC(2000, 0, 1));

/**
 * A JSON number or a numeric string such as "12.5". Booleans, arrays and null are rejected
 * rather than coerced (z.coerce would turn true into 1 and [5] into 5).
 */
const amountValue = z
  .union([z.number(), z.string().trim().regex(/^-?\d+(\.\d+)?$/).transform(Number)], {
    error: 'Amount must be a number',
  })
  .pipe(z.number().positive('Amount must be greater than 0').max(10_000_000, 'Amount is too large'));

/**
 * A YYYY-MM-DD or ISO datetime string. null and numbers are rejected rather than coerced
 * (z.coerce would turn both into 1970-01-01).
 */
const expenseDate = z
  .union([z.iso.date(), z.iso.datetime({ offset: true })], { error: 'Enter a valid date' })
  .transform((s) => new Date(s))
  .refine((d) => !Number.isNaN(d.getTime()), { message: 'Enter a valid date', abort: true })
  .refine((d) => d >= MIN_EXPENSE_DATE, 'Date cannot be before 2000-01-01')
  // One day of slack so users in timezones ahead of the server are not rejected.
  .refine((d) => d.getTime() <= Date.now() + ONE_DAY_MS, 'Date cannot be in the future');

const expenseFields = {
  title: z.string().trim().min(1, 'Title is required').max(100, 'Title must be at most 100 characters'),
  amount: amountValue,
  category: z.enum(CATEGORIES, { error: `Category must be one of: ${CATEGORIES.join(', ')}` }),
  date: expenseDate,
  note: z.string().trim().max(500, 'Note must be at most 500 characters'),
};

export const createExpenseSchema = z.object({
  ...expenseFields,
  note: expenseFields.note.optional().default(''),
});

// No defaults here: a field that is not sent must not be overwritten.
export const updateExpenseSchema = z
  .object(expenseFields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update');

export const listExpensesQuery = z
  .object({
    category: z.enum(CATEGORIES).optional(),
    month: monthString.optional(),
    from: validDate.optional(),
    to: validDate.optional(),
    search: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, { message: '"from" must be on or before "to"', path: ['from'] })
  .refine((q) => !q.month || (!q.from && !q.to), { message: 'Use either "month" or "from"/"to", not both', path: ['month'] });

export const summaryQuery = z.object({
  month: monthString.optional(),
});
