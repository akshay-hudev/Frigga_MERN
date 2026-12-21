import request from 'supertest';
import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';
import { setupDB, clearDB, teardownDB } from './setup.js';

const app = createApp();
const valid = { name: 'Asha Rao', email: 'Asha@Example.com', password: 'secret123' };

beforeAll(setupDB);
afterEach(clearDB);
afterAll(teardownDB);

describe('POST /api/auth/register', () => {
  it('creates a user, returns a token, and never returns the password', async () => {
    const res = await request(app).post('/api/auth/register').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ name: 'Asha Rao', email: 'asha@example.com' });
    expect(res.body.user.password).toBeUndefined();

    const stored = await User.findOne({ email: 'asha@example.com' }).select('+password');
    expect(stored.password).not.toBe(valid.password); // hashed
  });

  it('rejects a duplicate email (case-insensitive) with 409', async () => {
    await request(app).post('/api/auth/register').send(valid);
    const res = await request(app).post('/api/auth/register').send({ ...valid, email: 'asha@example.com' });
    expect(res.status).toBe(409);
  });

  it('returns field-level validation errors', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'nope', password: 'short' });
    expect(res.status).toBe(400);
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  it('rejects malformed JSON with 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{"name":');
    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/JSON/);
  });
});

describe('POST /api/auth/login and GET /api/auth/me', () => {
  beforeEach(() => request(app).post('/api/auth/register').send(valid));

  it('logs in with correct credentials and loads the profile', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: valid.email, password: valid.password });
    expect(login.status).toBe(200);

    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${login.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('asha@example.com');
  });

  it('uses the same 401 message for a wrong password and an unknown email', async () => {
    const wrongPw = await request(app).post('/api/auth/login').send({ email: valid.email, password: 'wrong1234' });
    const unknown = await request(app).post('/api/auth/login').send({ email: 'x@y.com', password: 'wrong1234' });
    expect(wrongPw.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrongPw.body.error.message).toBe(unknown.body.error.message);
  });

  it('rejects missing and invalid tokens', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    expect((await request(app).get('/api/auth/me').set('Authorization', 'Bearer garbage')).status).toBe(401);
  });

  it('updates the monthly budget', async () => {
    const { body } = await request(app).post('/api/auth/login').send({ email: valid.email, password: valid.password });
    const res = await request(app)
      .patch('/api/auth/me/budget')
      .set('Authorization', `Bearer ${body.token}`)
      .send({ monthlyBudget: 15000 });
    expect(res.status).toBe(200);
    expect(res.body.user.monthlyBudget).toBe(15000);

    const bad = await request(app)
      .patch('/api/auth/me/budget')
      .set('Authorization', `Bearer ${body.token}`)
      .send({ monthlyBudget: -5 });
    expect(bad.status).toBe(400);
  });
});

describe('misc', () => {
  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.message).toMatch(/Route not found/);
  });
});
