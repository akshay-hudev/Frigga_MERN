import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import ExpenseForm from '../components/ExpenseForm.jsx';
import ExpenseList from '../components/ExpenseList.jsx';
import Filters from '../components/Filters.jsx';
import SummaryPanel from '../components/SummaryPanel.jsx';
import Alert from '../components/Alert.jsx';
import { useDebounce } from '../utils/useDebounce.js';
import { currentMonth } from '../utils/format.js';

const emptyFilters = { search: '', category: '', from: '', to: '' };

export default function Dashboard() {
  const { setUser } = useAuth();
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [list, setList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(currentMonth);
  const [summary, setSummary] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Avoid one request per keystroke while typing in the search box.
  const debouncedSearch = useDebounce(filters.search, 300);

  useEffect(() => {
    api.categories().then(setCategories).catch((err) => setError(err.message));
  }, []);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      setList(await api.listExpenses({ ...filters, search: debouncedSearch, page, limit: 10 }));
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
    // filters.search is intentionally replaced by its debounced value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.category, filters.from, filters.to, debouncedSearch, page]);

  const loadSummary = useCallback(async () => {
    try {
      setSummary(await api.summary(month));
    } catch (err) {
      setError(err.message);
    }
  }, [month]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const refresh = () => Promise.all([loadList(), loadSummary()]);

  const flash = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3000);
  };

  const handleFilters = (next) => {
    setFilters(next);
    setPage(1);
  };

  const handleSubmit = async (values) => {
    if (editing) {
      await api.updateExpense(editing.id, values);
      setEditing(null);
      flash('Expense updated');
    } else {
      await api.createExpense(values);
      flash('Expense added');
    }
    await refresh();
  };

  const handleDelete = async (expense) => {
    if (!window.confirm(`Delete "${expense.title}"? This cannot be undone.`)) return;
    try {
      await api.deleteExpense(expense.id);
      if (editing?.id === expense.id) setEditing(null);
      // Step back a page if this removed the last item on the current page.
      if (list.items.length === 1 && page > 1) setPage(page - 1);
      else await loadList();
      await loadSummary();
      flash('Expense deleted');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleBudgetSave = async (amount) => {
    const { user } = await api.updateBudget(amount);
    setUser(user);
    await loadSummary();
    flash('Budget saved');
  };

  return (
    <div className="dashboard">
      <Alert onClose={() => setError('')}>{error}</Alert>
      <Alert type="success">{notice}</Alert>

      <div className="grid">
        <aside className="stack">
          <SummaryPanel summary={summary} month={month} onMonthChange={setMonth} onBudgetSave={handleBudgetSave} />
          <ExpenseForm categories={categories} expense={editing} onSubmit={handleSubmit} onCancel={() => setEditing(null)} />
        </aside>

        <section className="card">
          <h2>Expenses</h2>
          <Filters categories={categories} filters={filters} onChange={handleFilters} onReset={() => handleFilters(emptyFilters)} />
          <ExpenseList
            data={list}
            loading={loading}
            onEdit={(e) => {
              setEditing(e);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onDelete={handleDelete}
            onPage={setPage}
          />
        </section>
      </div>
    </div>
  );
}
