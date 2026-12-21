import { z } from 'zod';
import { CATEGORIES } from '../utils/categories.js';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const validDate = z.coerce
  .date({ error: 'Enter a valid date' })
  .refine((d) => !Number.isNaN(d.getTime()), 'Enter a valid date');

/** A calendar month such as 2026-12. */
const monthString = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must be in YYYY-MM format');

export const objectIdParam = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid expense id'),
});

const expenseFields = {
  title: z.string().trim().min(1, 'Title is required').max(100, 'Title must be at most 100 characters'),
  amount: z.coerce
    .number({ error: 'Amount must be a number' })
    .positive('Amount must be greater than 0')
    .max(10_000_000, 'Amount is too large'),
  category: z.enum(CATEGORIES, { error: `Category must be one of: ${CATEGORIES.join(', ')}` }),
  // One day of slack so users in timezones ahead of the server are not rejected.
  date: validDate.refine((d) => d.getTime() <= Date.now() + ONE_DAY_MS, 'Date cannot be in the future'),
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
