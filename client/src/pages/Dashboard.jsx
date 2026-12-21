import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Sidebar from '../components/Sidebar.jsx';
import StatCards from '../components/StatCards.jsx';
import SpendingChart from '../components/SpendingChart.jsx';
import MonthSwitcher from '../components/MonthSwitcher.jsx';
import BudgetHeadline from '../components/BudgetHeadline.jsx';
import ExpenseForm from '../components/ExpenseForm.jsx';
import ExpenseLedger from '../components/ExpenseLedger.jsx';
import CategoryBreakdown from '../components/CategoryBreakdown.jsx';
import Alert from '../components/Alert.jsx';
import { useDebounce } from '../utils/useDebounce.js';
import { monthLabel, todayInput } from '../utils/format.js';

const PAGE_SIZE = 20;
const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};
const MAX_ITEMS = 100; // the API's largest page
const emptyFilters = { search: '', category: '' };

/**
 * Runs `load` and hands its result to `apply`, ignoring results that arrive after a
 * newer call has started (fast typing or month switching can reorder responses).
 */
function useLatest() {
  const latest = useRef(0);
  return useCallback(async (load, apply, onError) => {
    const id = ++latest.current;
    try {
      const result = await load();
      if (id === latest.current) apply(result);
    } catch (err) {
      if (id === latest.current) onError(err);
    }
    return id === latest.current;
  }, []);
}

export default function Dashboard() {
  const { user, setUser } = useAuth();
  const today = todayInput();
  const thisMonth = today.slice(0, 7);

  const [month, setMonth] = useState(thisMonth);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [shown, setShown] = useState(PAGE_SIZE);
  const [list, setList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const formRef = useRef(null);
  const amountRef = useRef(null);
  const noticeTimer = useRef(null);
  const latestList = useLatest();
  const latestSummary = useLatest();

  // Avoid one request per keystroke while typing in the search box.
  const debouncedSearch = useDebounce(filters.search, 300);

  useEffect(() => {
    api.categories().then(setCategories).catch((err) => setError(err.message));
  }, []);

  const loadList = useCallback(async () => {
    setLoading(true);
    const query = { month, category: filters.category, search: debouncedSearch, page: 1, limit: shown };
    const filtered = Boolean(query.category || query.search);
    const isLatest = await latestList(
      () => api.listExpenses(query),
      (result) => setList({ ...result, filtered }),
      (err) => setError(err.message)
    );
    if (isLatest) setLoading(false);
  }, [month, filters.category, debouncedSearch, shown, latestList]);

  const loadSummary = useCallback(
    () => latestSummary(() => api.summary(month), setSummary, (err) => setError(err.message)),
    [month, latestSummary]
  );

  useEffect(() => {
    loadList();
  }, [loadList]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  // Bring the form into view when an expense is picked for editing.
  useEffect(() => {
    if (!editing) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    formRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    amountRef.current?.focus({ preventScroll: true });
  }, [editing]);

  const refresh = () => Promise.all([loadList(), loadSummary()]);

  const flash = (message) => {
    clearTimeout(noticeTimer.current);
    setNotice(message);
    noticeTimer.current = setTimeout(() => setNotice(''), 3000);
  };

  const changeMonth = (next) => {
    setMonth(next);
    setShown(PAGE_SIZE);
    setSummary(null);
    setList(null);
  };

  const changeFilters = (next) => {
    setFilters(next);
    setShown(PAGE_SIZE);
  };

  const handleSubmit = async (values) => {
    const savedMonth = values.date.slice(0, 7);
    const where = savedMonth === month ? '' : ` to ${monthLabel(savedMonth)}`;
    if (editing) {
      await api.updateExpense(editing.id, values);
      setEditing(null);
      flash(`Expense updated${where ? ` and moved${where}` : ''}`);
    } else {
      await api.createExpense(values);
      flash(`Expense added${where}`);
    }
    await refresh();
  };

  const handleDelete = async (expense) => {
    if (!window.confirm(`Delete "${expense.title}"? This cannot be undone.`)) return;
    try {
      await api.deleteExpense(expense.id);
      if (editing?.id === expense.id) setEditing(null);
      await refresh();
      flash('Expense deleted');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleBudgetSave = async (amount) => {
    const { user } = await api.updateBudget(amount);
    setUser(user);
    await loadSummary();
    flash(amount ? 'Budget saved' : 'Budget turned off');
  };

  const focusForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    amountRef.current?.focus({ preventScroll: true });
  };

  return (
    <div className="shell">
      <Sidebar />
      <div className="shell-main">
        <header className="topbar">
          <div>
            <p className="topbar-greeting">{greeting()}, {user?.name?.split(' ')[0]}</p>
            <p className="topbar-sub">Here is how {monthLabel(month)} is going.</p>
          </div>
          <div className="topbar-actions">
            <MonthSwitcher month={month} latest={thisMonth} onChange={changeMonth} />
            <button type="button" className="btn btn-primary" onClick={focusForm}>
              + New expense
            </button>
          </div>
        </header>

        <main className="page">
          <Alert onClose={() => setError('')}>{error}</Alert>

          <section id="overview" className="overview">
            <BudgetHeadline key={month} summary={summary} month={month} today={today} onBudgetSave={handleBudgetSave} />
            <CategoryBreakdown summary={summary} month={month} />
          </section>

          <StatCards summary={summary} month={month} today={today} />

          <SpendingChart summary={summary} month={month} today={today} />

          <div className="dashboard-grid">
            <div className="area-ledger" id="expenses">
              <ExpenseLedger
                data={list}
                loading={loading}
                month={month}
                categories={categories}
                filters={filters}
                onFiltersChange={changeFilters}
                onEdit={setEditing}
                onDelete={handleDelete}
                onShowMore={() => setShown((n) => Math.min(n + PAGE_SIZE, MAX_ITEMS))}
                pageSize={PAGE_SIZE}
                maxItems={MAX_ITEMS}
                editingId={editing?.id}
              />
            </div>
            <div className="area-form" id="add-expense" ref={formRef}>
              <ExpenseForm
                categories={categories}
                expense={editing}
                onSubmit={handleSubmit}
                onCancel={() => setEditing(null)}
                amountRef={amountRef}
              />
            </div>
          </div>
        </main>
      </div>

      <div className={`toast${notice ? ' is-visible' : ''}`} role="status" aria-live="polite">
        {notice}
      </div>
    </div>
  );
}
