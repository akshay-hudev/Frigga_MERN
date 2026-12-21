import { Router } from 'express';
import {
  listExpenses,
  getExpense,
  createExpense,
  updateExpense,
  deleteExpense,
  getSummary,
} from '../controllers/expense.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createExpenseSchema,
  updateExpenseSchema,
  listExpensesQuery,
  summaryQuery,
  objectIdParam,
} from '../validators/expense.validators.js';

const router = Router();
router.use(requireAuth);

router.get('/', validate(listExpensesQuery, 'query'), listExpenses);
router.post('/', validate(createExpenseSchema), createExpense);
// Declared before "/:id" so "summary" is not treated as an id.
router.get('/summary', validate(summaryQuery, 'query'), getSummary);
router.get('/:id', validate(objectIdParam, 'params'), getExpense);
router.patch('/:id', validate(objectIdParam, 'params'), validate(updateExpenseSchema), updateExpense);
router.delete('/:id', validate(objectIdParam, 'params'), deleteExpense);

export default router;
