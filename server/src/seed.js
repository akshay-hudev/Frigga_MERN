/**
 * Demo data: one account with a monthly budget and a few weeks of expenses dated
 * relative to today, so the dashboard always opens on a month in progress.
 * Used by `npm run dev:memory`, and by `npm run seed` for a real database.
 */
import { pathToFileURL } from 'node:url';
import { User } from './models/User.js';
import { Expense } from './models/Expense.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';

export const DEMO_ACCOUNT = { name: 'Asha Rao', email: 'demo@spendwise.app', password: 'demo1234' };
const DEMO_BUDGET = 25000;

// [title, amount, category, days before today, note]
const EXPENSES = [
  ['Cab to airport', 820, 'Transport', 2],
  ['Winter jacket', 2999, 'Shopping', 5],
  ['Dinner with friends', 1450, 'Food', 7, 'Split with Rahul and Meera'],
  ['Udemy course', 499, 'Education', 9],
  ['Pharmacy', 420, 'Health', 11],
  ['Movie night', 760, 'Entertainment', 13, 'PVR, two tickets'],
  ['Electricity bill', 1680, 'Utilities', 15],
  ['Metro card recharge', 500, 'Transport', 17],
  ['Groceries', 2340.5, 'Food', 18],
  ['Monthly rent share', 9000, 'Housing', 20],
  ['Mobile recharge', 299, 'Utilities', 26],
  ['Groceries', 1875.25, 'Food', 31],
  ['Birthday gift for Meera', 1200, 'Shopping', 38],
  ['Monthly rent share', 9000, 'Housing', 50],
];

/** The UTC calendar day `daysAgo` days before today, matching how the API stores dates. */
function daysBefore(daysAgo) {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - daysAgo));
}

/** Creates the demo account and its expenses. Returns false if the account already exists. */
export async function seedDemoData() {
  if (await User.exists({ email: DEMO_ACCOUNT.email })) return false;
  const user = await User.create({ ...DEMO_ACCOUNT, monthlyBudget: DEMO_BUDGET });
  await Expense.insertMany(
    EXPENSES.map(([title, amount, category, daysAgo, note = '']) => ({
      user: user._id,
      title,
      amount,
      category,
      note,
      date: daysBefore(daysAgo),
    }))
  );
  return true;
}

// `npm run seed` adds the demo account to the database in MONGODB_URI.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await connectDB(env.mongoUri);
    const created = await seedDemoData();
    console.log(created ? `Demo account created: ${DEMO_ACCOUNT.email} / ${DEMO_ACCOUNT.password}` : 'Demo account already exists');
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}
