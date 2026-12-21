import { budgetPace, describeMonth } from './pace.js';
import { daysInMonth, shiftMonth } from './month.js';

const today = '2026-12-21';
const december = (spent, budget = 25000) => budgetPace({ month: '2026-12', budget, spent }, today);

describe('budgetPace', () => {
  it('counts today among the days left and compares spending with the calendar', () => {
    const pace = december(10000);
    expect(pace).toMatchObject({ timing: 'current', daysLeft: 11, monthPct: 68, usedPct: 40, status: 'on-track', remaining: 15000 });
    expect(pace.perDay).toBeCloseTo(15000 / 11);
  });

  it('warns when spending runs ahead of the calendar', () => {
    const pace = december(20468.5);
    expect(pace).toMatchObject({ usedPct: 82, status: 'ahead', remaining: 4531.5 });
    expect(Math.round(pace.perDay)).toBe(412);
  });

  it('marks the month as over budget and stops suggesting a daily amount', () => {
    expect(december(26000)).toMatchObject({ status: 'over', remaining: -1000, perDay: null });
  });

  it('has one day left on the last day of the month', () => {
    expect(budgetPace({ month: '2026-12', budget: 100, spent: 10 }, '2026-12-31')).toMatchObject({ daysLeft: 1, monthPct: 100 });
  });

  it('treats earlier months as finished', () => {
    const pace = budgetPace({ month: '2026-11', budget: 25000, spent: 30000 }, today);
    expect(pace).toMatchObject({ timing: 'past', daysLeft: 0, monthPct: 100, status: 'over', perDay: null });
  });

  it('works without a budget', () => {
    expect(december(500, 0)).toMatchObject({ hasBudget: false, status: 'no-budget', usedPct: null, remaining: null });
  });
});

describe('describeMonth', () => {
  const summary = (total, budget = 25000, count = 10) => ({ total, budget, count });

  it('leads with what is left and a daily allowance', () => {
    const { headline, detail } = describeMonth(december(20468.5), summary(20468.5), '2026-12');
    expect(headline).toBe('₹4,531.50 left for the last 11 days of December.');
    expect(detail).toBe("That's about ₹412 a day. You've spent ₹20,468.50 of your ₹25,000 budget.");
  });

  it('says how far over budget the month is', () => {
    const { headline } = describeMonth(december(26000), summary(26000), '2026-12');
    expect(headline).toBe('₹1,000 over budget, with 11 days of December still to go.');
  });

  it('uses "all" on the first day and "the last day" at the end of the month', () => {
    const first = budgetPace({ month: '2026-12', budget: 25000, spent: 0 }, '2026-12-01');
    expect(describeMonth(first, summary(0, 25000, 0), '2026-12').headline).toBe('₹25,000 left for all 31 days of December.');
    const last = budgetPace({ month: '2026-12', budget: 25000, spent: 24000 }, '2026-12-31');
    expect(describeMonth(last, summary(24000), '2026-12').headline).toBe('₹1,000 left for the last day of December.');
  });

  it('describes a finished month against the current budget', () => {
    const pace = budgetPace({ month: '2026-11', budget: 25000, spent: 21000 }, today);
    expect(describeMonth(pace, summary(21000), '2026-11')).toEqual({
      headline: 'November ended ₹4,000 under budget.',
      detail: 'You spent ₹21,000 against your current ₹25,000 budget.',
    });
  });

  it('does not call an empty past month "under budget"', () => {
    const pace = budgetPace({ month: '2026-10', budget: 25000, spent: 0 }, today);
    expect(describeMonth(pace, summary(0, 25000, 0), '2026-10').headline).toBe('Nothing was logged in October.');
  });

  it('invites the user to set a budget when there is none', () => {
    const { headline, detail } = describeMonth(december(1250.75, 0), summary(1250.75, 0), '2026-12');
    expect(headline).toBe("You've spent ₹1,250.75 so far in December.");
    expect(detail).toMatch(/budget/);
  });
});

describe('month helpers', () => {
  it('crosses year boundaries and knows leap years', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2027-01', -1)).toBe('2026-12');
    expect(daysInMonth('2028-02')).toBe(29);
    expect(daysInMonth('2027-02')).toBe(28);
  });
});
