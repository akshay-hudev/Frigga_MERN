import { validateExpense, validateLogin, validateRegister } from './validation.js';

describe('validateExpense', () => {
  const ok = { title: 'Lunch', amount: '120', category: 'Food', date: '2026-12-01' };
  const today = new Date('2026-12-21T12:00:00Z');

  it('accepts a valid expense', () => {
    expect(validateExpense(ok, today)).toEqual({});
  });

  it('flags every invalid field', () => {
    const errors = validateExpense({ title: '  ', amount: '-1', category: '', date: '' }, today);
    expect(Object.keys(errors).sort()).toEqual(['amount', 'category', 'date', 'title']);
  });

  it('rejects non-numeric amounts and future dates', () => {
    expect(validateExpense({ ...ok, amount: 'abc' }, today).amount).toMatch(/number/);
    expect(validateExpense({ ...ok, date: '2027-01-15' }, today).date).toMatch(/future/);
  });
});

describe('auth validation', () => {
  it('requires a letter and a number in the password', () => {
    expect(validateRegister({ name: 'Asha', email: 'a@b.co', password: 'abcdefgh' }).password).toBeDefined();
    expect(validateRegister({ name: 'Asha', email: 'a@b.co', password: 'abcdefg1' })).toEqual({});
  });

  it('validates the login email', () => {
    expect(validateLogin({ email: 'nope', password: 'x' }).email).toBeDefined();
  });
});
