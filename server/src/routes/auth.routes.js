import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { register, login, me, updateBudget } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { registerSchema, loginSchema, budgetSchema } from '../validators/auth.validators.js';
import { env } from '../config/env.js';

const router = Router();

// Slows down password guessing. Disabled in tests so suites can log in freely.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skip: () => env.isTest,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { message: 'Too many attempts, please try again later' } },
});

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.get('/me', requireAuth, me);
router.patch('/me/budget', requireAuth, validate(budgetSchema), updateBudget);

export default router;
