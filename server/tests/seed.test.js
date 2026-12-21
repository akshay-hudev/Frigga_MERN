import request from 'supertest';
import { createApp } from '../src/app.js';
import { Expense } from '../src/models/Expense.js';
import { DEMO_ACCOUNT, seedDemoData } from '../src/seed.js';
import { setupDB, clearDB, teardownDB } from './setup.js';

const app = createApp();

beforeAll(setupDB);
afterEach(clearDB);
afterAll(teardownDB);

describe('demo data', () => {
  it('creates a working demo account once, with expenses that pass the API rules', async () => {
    expect(await seedDemoData()).toBe(true);
    expect(await seedDemoData()).toBe(false); // safe to run again

    const login = await request(app).post('/api/auth/login').send({ email: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.password });
    expect(login.status).toBe(200);
    expect(login.body.user.monthlyBudget).toBe(25000);

    const expenses = await Expense.find();
    expect(expenses).toHaveLength(14);
    expect(expenses.every((e) => e.date.getTime() <= Date.now())).toBe(true);
  });
});
