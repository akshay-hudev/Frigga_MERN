import { User } from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { ApiError } from '../utils/ApiError.js';

export async function register(req, res) {
  const { name, email, password } = req.validated.body;

  if (await User.exists({ email })) throw ApiError.conflict('An account with this email already exists');

  const user = await User.create({ name, email, password });
  res.status(201).json({ token: signToken(user.id), user });
}

export async function login(req, res) {
  const { email, password } = req.validated.body;
  const user = await User.findOne({ email }).select('+password');

  // Same message for both cases so the API does not reveal which emails are registered.
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  res.json({ token: signToken(user.id), user });
}

export function me(req, res) {
  res.json({ user: req.user });
}

export async function updateBudget(req, res) {
  req.user.monthlyBudget = req.validated.body.monthlyBudget;
  await req.user.save();
  res.json({ user: req.user });
}
