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

    expect(screen.getByText('Title is required')).toBeInTheDocument();
    expect(screen.getByText('Choose a category', { selector: 'small' })).toHaveRole('alert');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits cleaned values and resets after a successful create', async () => {
    const onSubmit = vi.fn().mockResolvedValue();
    render(<ExpenseForm categories={categories} onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText('Title'), '  Metro card  ');
    await userEvent.type(screen.getByLabelText(/^Amount/), '250');
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'Transport');
    await userEvent.click(screen.getByRole('button', { name: 'Add expense' }));

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ title: 'Metro card', amount: 250, category: 'Transport' }));
    expect(screen.getByLabelText('Title')).toHaveValue('');
  });

  it('maps server validation errors onto the matching fields', async () => {
    const onSubmit = vi.fn().mockRejectedValue(
      new ApiError(400, 'Validation failed', [{ field: 'title', message: 'Title is taken (server)' }])
    );
    render(<ExpenseForm categories={categories} onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText('Title'), 'Rent');
    await userEvent.type(screen.getByLabelText(/^Amount/), '9000');
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'Food');
    await userEvent.click(screen.getByRole('button', { name: 'Add expense' }));

    expect(await screen.findByText('Title is taken (server)')).toBeInTheDocument();
    expect(screen.getByText('Validation failed')).toBeInTheDocument();
  });

  it('pre-fills values in edit mode', () => {
    const expense = { id: '1', title: 'Bus', amount: 40, category: 'Transport', date: '2026-12-10T00:00:00.000Z', note: '' };
    render(<ExpenseForm categories={categories} expense={expense} onSubmit={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByLabelText('Title')).toHaveValue('Bus');
    expect(screen.getByLabelText('Date')).toHaveValue('2026-12-10');
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument();
  });
});
