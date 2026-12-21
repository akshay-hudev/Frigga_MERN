import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ExpenseLedger, { groupByDay } from './ExpenseLedger.jsx';

const items = [
  { id: 'a', title: 'Cab to airport', amount: 820, category: 'Transport', date: '2026-12-19T00:00:00.000Z', note: '' },
  { id: 'b', title: 'Lunch', amount: 250.5, category: 'Food', date: '2026-12-16T00:00:00.000Z', note: '' },
  { id: 'c', title: 'Winter jacket', amount: 2999, category: 'Shopping', date: '2026-12-16T00:00:00.000Z', note: 'Sale price' },
];

const props = {
  loading: false,
  month: '2026-12',
  categories: ['Food', 'Shopping', 'Transport'],
  filters: { search: '', category: '' },
  onFiltersChange: vi.fn(),
  onEdit: vi.fn(),
  onDelete: vi.fn(),
  onShowMore: vi.fn(),
  pageSize: 20,
  maxItems: 100,
};

describe('groupByDay', () => {
  it('groups consecutive expenses by day and totals each day', () => {
    expect(groupByDay(items).map((g) => [g.day, g.items.length, g.total])).toEqual([
      ['2026-12-19', 1, 820],
      ['2026-12-16', 2, 3249.5],
    ]);
  });
});

describe('<ExpenseLedger />', () => {
  it('shows each day with its total, newest first', () => {
    render(<ExpenseLedger {...props} data={{ items, total: 3 }} />);
    const days = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(days).toEqual(['Saturday, 19 December', 'Wednesday, 16 December']);
    expect(screen.getByText('₹3,249.50')).toBeInTheDocument();
    expect(screen.getByText('3 in December')).toBeInTheDocument();
  });

  it('hides the oldest day total while older expenses are still to load', async () => {
    const onShowMore = vi.fn();
    render(<ExpenseLedger {...props} onShowMore={onShowMore} data={{ items, total: 25 }} />);
    expect(screen.queryByText('₹3,249.50')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show 20 older expenses' }));
    expect(onShowMore).toHaveBeenCalled();
  });

  it('names the expense on its edit and delete buttons', async () => {
    const onDelete = vi.fn();
    render(<ExpenseLedger {...props} onDelete={onDelete} data={{ items, total: 3 }} />);
    await userEvent.click(screen.getByRole('button', { name: 'Delete Lunch' }));
    expect(onDelete).toHaveBeenCalledWith(items[1]);
  });

  it('describes the list it is showing while results for new filters load', () => {
    render(<ExpenseLedger {...props} loading filters={{ search: '', category: 'Food' }} data={{ items, total: 3, filtered: false }} />);
    expect(screen.getByText('3 in December')).toBeInTheDocument();
    expect(screen.queryByText(/matching/)).not.toBeInTheDocument();
  });

  it('explains an empty month and an empty search differently', () => {
    const { rerender } = render(<ExpenseLedger {...props} data={{ items: [], total: 0 }} />);
    expect(screen.getByText('Nothing logged in December yet.')).toBeInTheDocument();

    rerender(<ExpenseLedger {...props} filters={{ search: 'taxi', category: '' }} data={{ items: [], total: 0, filtered: true }} />);
    expect(screen.getByText('No expenses in December match these filters.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeInTheDocument();
  });
});
