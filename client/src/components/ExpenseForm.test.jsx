import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ExpenseForm from './ExpenseForm.jsx';
import { ApiError } from '../api/client.js';

const categories = ['Food', 'Transport'];

describe('<ExpenseForm />', () => {
  it('shows client-side errors and does not submit an empty form', async () => {
    const onSubmit = vi.fn();
    render(<ExpenseForm categories={categories} onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole('button', { name: 'Add expense' }));

    expect(screen.getByText('Enter what it was for')).toBeInTheDocument();
    expect(screen.getByText('Choose a category')).toHaveRole('alert');
    expect(screen.getByLabelText(/^Amount/)).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('offers the categories as radio buttons', async () => {
    render(<ExpenseForm categories={categories} onSubmit={vi.fn()} />);
    const group = screen.getByRole('group', { name: 'Category' });
    expect(group).toBeInTheDocument();

    await userEvent.click(screen.getByRole('radio', { name: 'Transport' }));
    expect(screen.getByRole('radio', { name: 'Transport' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Food' })).not.toBeChecked();
  });

  it('submits cleaned values and resets after a successful create', async () => {
    const onSubmit = vi.fn().mockResolvedValue();
    render(<ExpenseForm categories={categories} onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText(/^Amount/), '250');
    await userEvent.type(screen.getByLabelText('What was it for?'), '  Metro card  ');
    await userEvent.click(screen.getByRole('radio', { name: 'Transport' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add expense' }));

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ title: 'Metro card', amount: 250, category: 'Transport' }));
    expect(screen.getByLabelText('What was it for?')).toHaveValue('');
    expect(screen.getByRole('radio', { name: 'Transport' })).not.toBeChecked();
  });

  it('maps server validation errors onto the matching fields', async () => {
    const onSubmit = vi.fn().mockRejectedValue(
      new ApiError(400, 'Validation failed', [{ field: 'title', message: 'Title is taken (server)' }])
    );
    render(<ExpenseForm categories={categories} onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText(/^Amount/), '9000');
    await userEvent.type(screen.getByLabelText('What was it for?'), 'Rent');
    await userEvent.click(screen.getByRole('radio', { name: 'Food' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add expense' }));

    expect(await screen.findByText('Title is taken (server)')).toBeInTheDocument();
    expect(screen.getByText('Validation failed')).toBeInTheDocument();
  });

  it('pre-fills values in edit mode', () => {
    const expense = { id: '1', title: 'Bus', amount: 40, category: 'Transport', date: '2026-12-10T00:00:00.000Z', note: '' };
    render(<ExpenseForm categories={categories} expense={expense} onSubmit={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByRole('heading', { name: 'Edit expense' })).toBeInTheDocument();
    expect(screen.getByLabelText('What was it for?')).toHaveValue('Bus');
    expect(screen.getByLabelText(/^Amount/)).toHaveValue(40);
    expect(screen.getByRole('radio', { name: 'Transport' })).toBeChecked();
    expect(screen.getByLabelText('Date')).toHaveValue('2026-12-10');
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument();
  });
});
