import request from 'supertest';
import { createApp } from '../src/app.js';
import { Expense } from '../src/models/Expense.js';
import { setupDB, clearDB, teardownDB } from './setup.js';

const app = createApp();

beforeAll(setupDB);
afterEach(clearDB);
afterAll(teardownDB);

async function registerUser(email = 'user@example.com') {
  const res = await request(app).post('/api/auth/register').send({ name: 'Test User', email, password: 'secret123' });
  return res.body.token;
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });
const sample = { title: 'Groceries', amount: 450.5, category: 'Food', date: '2026-12-05' };

describe('expenses CRUD', () => {
  let token;
  beforeEach(async () => {
    token = await registerUser();
  });

  it('requires authentication', async () => {
    expect((await request(app).get('/api/expenses')).status).toBe(401);
  });

  it('creates, reads, updates and deletes an expense, persisting each change', async () => {
    const created = await request(app).post('/api/expenses').set(auth(token)).send(sample);
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ title: 'Groceries', amount: 450.5, category: 'Food', note: '' });
    const { id } = created.body;
    expect(await Expense.countDocuments()).toBe(1);

    const fetched = await request(app).get(`/api/expenses/${id}`).set(auth(token));
    expect(fetched.status).toBe(200);
    expect(fetched.body.id).toBe(id);

    const updated = await request(app).patch(`/api/expenses/${id}`).set(auth(token)).send({ amount: 500 });
    expect(updated.status).toBe(200);
    expect(updated.body.amount).toBe(500);
    expect(updated.body.title).toBe('Groceries'); // untouched fields keep their value
    expect((await Expense.findById(id)).amount).toBe(500);

    const deleted = await request(app).delete(`/api/expenses/${id}`).set(auth(token));
    expect(deleted.status).toBe(204);
    expect(await Expense.countDocuments()).toBe(0);
  });

  it('does not wipe the note when an update omits it', async () => {
    const { body } = await request(app).post('/api/expenses').set(auth(token)).send({ ...sample, note: 'weekly shop' });
    const res = await request(app).patch(`/api/expenses/${body.id}`).set(auth(token)).send({ title: 'Big shop' });
    expect(res.body.note).toBe('weekly shop');
  });

  it('validates the body', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .set(auth(token))
      .send({ title: '', amount: -3, category: 'Crypto', date: 'not-a-date' });
    expect(res.status).toBe(400);
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['title', 'amount', 'category', 'date']));
  });

  it('rejects future dates and empty updates', async () => {
    const future = await request(app).post('/api/expenses').set(auth(token)).send({ ...sample, date: '2999-01-01' });
    expect(future.status).toBe(400);

    const { body } = await request(app).post('/api/expenses').set(auth(token)).send(sample);
    const empty = await request(app).patch(`/api/expenses/${body.id}`).set(auth(token)).send({});
    expect(empty.status).toBe(400);
  });

  it('returns 400 for a malformed id and 404 for a missing one', async () => {
    expect((await request(app).get('/api/expenses/123').set(auth(token))).status).toBe(400);
    expect((await request(app).get('/api/expenses/64b7f0c2a1b2c3d4e5f60718').set(auth(token))).status).toBe(404);
  });
});

describe('data isolation between users', () => {
  it("never lets a user read, edit or delete another user's expense", async () => {
    const alice = await registerUser('alice@example.com');
    const bob = await registerUser('bob@example.com');
    const { body } = await request(app).post('/api/expenses').set(auth(alice)).send(sample);

    expect((await request(app).get(`/api/expenses/${body.id}`).set(auth(bob))).status).toBe(404);
    expect((await request(app).patch(`/api/expenses/${body.id}`).set(auth(bob)).send({ amount: 1 })).status).toBe(404);
    expect((await request(app).delete(`/api/expenses/${body.id}`).set(auth(bob))).status).toBe(404);
    expect((await request(app).get('/api/expenses').set(auth(bob))).body.total).toBe(0);
    expect((await Expense.findById(body.id)).amount).toBe(450.5);
  });
});

describe('PATCH /api/expenses/:id', () => {
  let token;
  let expense;
  beforeEach(async () => {
    token = await registerUser();
    expense = (await request(app).post('/api/expenses').set(auth(token)).send(sample)).body;
  });

  const userId = async (t) => (await request(app).get('/api/auth/me').set(auth(t))).body.user.id;
  const patch = (body, id = expense.id) => request(app).patch(`/api/expenses/${id}`).set(auth(token)).send(body);
  const fieldsOf = (res) => res.body.error.details.map((d) => d.field);

  it('user and _id in the body are ignored', async () => {
    const other = await registerUser('other@example.com');
    const ownerId = await userId(token);
    const otherId = await userId(other);

    const res = await patch({ title: 'Renamed', user: otherId, _id: '64b7f0c2a1b2c3d4e5f60718' });
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(expense.id);
    expect(res.body.title).toBe('Renamed');

    const doc = await Expense.findById(expense.id);
    expect(doc.user.toString()).toBe(ownerId);
    expect(await Expense.countDocuments()).toBe(1);

    expect((await request(app).get(`/api/expenses/${expense.id}`).set(auth(token))).status).toBe(200);
    expect((await request(app).get(`/api/expenses/${expense.id}`).set(auth(other))).status).toBe(404);
  });

  it.each([
    ['date', { date: null }],
    ['date', { date: 0 }],
    ['amount', { amount: true }],
    ['amount', { amount: [5] }],
    ['amount', { amount: null }],
  ])('rejects a non-coercible %s: %j', async (field, body) => {
    const res = await patch(body);
    expect(res.status).toBe(400);
    expect(fieldsOf(res)).toContain(field);

    const doc = await Expense.findById(expense.id);
    expect(doc.amount).toBe(450.5);
    expect(doc.date.toISOString()).toBe('2026-12-05T00:00:00.000Z');
  });

  it('accepts a numeric string amount and a date-only string', async () => {
    const res = await patch({ amount: '612.40', date: '2026-12-01' });
    expect(res.status).toBe(200);
    expect(res.body.amount).toBe(612.4);

    const doc = await Expense.findById(expense.id);
    expect(doc.amount).toBe(612.4);
    expect(doc.date.toISOString()).toBe('2026-12-01T00:00:00.000Z');
  });

  it.each([
    ['title', { title: '   ' }],
    ['amount', { amount: -3 }],
    ['category', { category: 'Crypto' }],
    ['note', { note: 'x'.repeat(501) }],
  ])('validates %s on update', async (field, body) => {
    const res = await patch(body);
    expect(res.status).toBe(400);
    expect(fieldsOf(res)).toContain(field);
  });

  it('rejects a future date', async () => {
    const res = await patch({ date: '2999-01-01' });
    expect(res.status).toBe(400);
    expect(res.body.error.details).toContainEqual({ field: 'date', message: 'Date cannot be in the future' });
  });

  it('rejects a date before 2000', async () => {
    const res = await patch({ date: '1999-12-31' });
    expect(res.status).toBe(400);
    expect(res.body.error.details).toContainEqual({ field: 'date', message: 'Date cannot be before 2000-01-01' });
  });

  it('returns 400 for a malformed id and 404 for a missing one', async () => {
    const bad = await patch({ title: 'Renamed' }, '123');
    expect(bad.status).toBe(400);
    expect(bad.body.error.details).toContainEqual({ field: 'id', message: 'Invalid expense id' });

    const missing = await patch({ title: 'Renamed' }, '64b7f0c2a1b2c3d4e5f60718');
    expect(missing.status).toBe(404);
    expect((await Expense.findById(expense.id)).title).toBe('Groceries');
  });
});

describe('listing, filtering and summary', () => {
  let token;
  beforeEach(async () => {
    token = await registerUser();
    const rows = [
      { title: 'Bus pass', amount: 800, category: 'Transport', date: '2026-11-28' },
      { title: 'Groceries', amount: 1200.25, category: 'Food', date: '2026-12-02' },
      { title: 'Dinner (out)', amount: 650, category: 'Food', date: '2026-12-10' },
      { title: 'Electricity', amount: 1500, category: 'Utilities', date: '2026-12-12' },
    ];
    for (const row of rows) await request(app).post('/api/expenses').set(auth(token)).send(row);
  });

  it('sorts newest first and paginates', async () => {
    const res = await request(app).get('/api/expenses?limit=2&page=1').set(auth(token));
    expect(res.body.items.map((e) => e.title)).toEqual(['Electricity', 'Dinner (out)']);
    expect(res.body).toMatchObject({ total: 4, totalPages: 2, page: 1 });
  });

  it('filters by category, date range and search text (regex characters are escaped)', async () => {
    const food = await request(app).get('/api/expenses?category=Food').set(auth(token));
    expect(food.body.total).toBe(2);

    const range = await request(app).get('/api/expenses?from=2026-12-01&to=2026-12-11').set(auth(token));
    expect(range.body.items.map((e) => e.title).sort()).toEqual(['Dinner (out)', 'Groceries']);

    const search = await request(app).get(`/api/expenses?search=${encodeURIComponent('(out)')}`).set(auth(token));
    expect(search.body.items).toHaveLength(1);
  });

  it('rejects an inverted date range', async () => {
    const res = await request(app).get('/api/expenses?from=2026-12-31&to=2026-12-01').set(auth(token));
    expect(res.status).toBe(400);
  });

  it('includes expenses from any time of day on the "to" date', async () => {
    const late = { title: 'Late snack', amount: 90, category: 'Food', date: '2026-12-12T18:30:00.000Z' };
    await request(app).post('/api/expenses').set(auth(token)).send(late);
    const res = await request(app).get('/api/expenses?from=2026-12-12&to=2026-12-12').set(auth(token));
    expect(res.body.items.map((e) => e.title).sort()).toEqual(['Electricity', 'Late snack']);
  });

  it('lists one month using the same window as the summary', async () => {
    const list = await request(app).get('/api/expenses?month=2026-12').set(auth(token));
    expect(list.status).toBe(200);
    expect(list.body.items.map((e) => e.title)).toEqual(['Electricity', 'Dinner (out)', 'Groceries']);
    const summary = await request(app).get('/api/expenses/summary?month=2026-12').set(auth(token));
    expect(summary.body.count).toBe(list.body.total);
  });

  it('rejects mixing a month with a date range', async () => {
    const res = await request(app).get('/api/expenses?month=2026-12&from=2026-12-01').set(auth(token));
    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d) => d.field)).toContain('month');
  });

  it('summarises a month by category and compares it with the budget', async () => {
    await request(app).patch('/api/auth/me/budget').set(auth(token)).send({ monthlyBudget: 3000 });
    const res = await request(app).get('/api/expenses/summary?month=2026-12').set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ month: '2026-12', total: 3350.25, count: 3, budget: 3000, remaining: -350.25, overBudget: true });
    expect(res.body.byCategory[0]).toEqual({ category: 'Food', total: 1850.25, count: 2 });
    // Daily totals, oldest first, add up to the month's total.
    expect(res.body.byDay.map((d) => d.date)).toEqual([...res.body.byDay.map((d) => d.date)].sort());
    expect(res.body.byDay.reduce((sum, d) => sum + d.total, 0)).toBeCloseTo(3350.25, 2);
  });

  it('validates the month format', async () => {
    expect((await request(app).get('/api/expenses/summary?month=2026-13').set(auth(token))).status).toBe(400);
  });
});
