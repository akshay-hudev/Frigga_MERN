import { compactRupees, spendingSeries } from './series.js';

const byDay = [
  { date: '2026-12-01', total: 9000 },
  { date: '2026-12-03', total: 2340.5 },
  { date: '2026-12-19', total: 820 },
];

describe('spendingSeries', () => {
  it('has one point per day and a running total that stops at today', () => {
    const s = spendingSeries({ byDay, budget: 31000 }, '2026-12', '2026-12-21');
    expect(s).toHaveLength(31);
    expect(s[0]).toEqual({ day: 1, date: '2026-12-01', spent: 9000, total: 9000, pace: 1000 });
    expect(s[2].total).toBe(11340.5);
    expect(s[20].total).toBe(12160.5); // the 21st, today
    expect(s[21].total).toBeNull(); // the 22nd hasn't happened yet
    expect(s[30].pace).toBe(31000);
  });

  it('fills a past month to the end and leaves pace empty without a budget', () => {
    const s = spendingSeries({ byDay: [{ date: '2026-11-30', total: 50 }], budget: 0 }, '2026-11', '2026-12-21');
    expect(s).toHaveLength(30);
    expect(s[29].total).toBe(50);
    expect(s.every((p) => p.pace === null)).toBe(true);
  });

  it('has no running total for a future month', () => {
    const s = spendingSeries({}, '2027-01', '2026-12-21');
    expect(s.every((p) => p.total === null)).toBe(true);
  });
});

describe('compactRupees', () => {
  it('shortens thousands', () => {
    expect(compactRupees(12500)).toBe('₹12.5k');
    expect(compactRupees(500)).toBe('₹500');
  });
});
