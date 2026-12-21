import { useCallback, useEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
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
import { formatAmount, monthLabel, todayInput } from '../utils/format.js';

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
  const [toDelete, setToDelete] = useState(null);

  const formRef = useRef(null);
  const amountRef = useRef(null);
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

  // Bring the form into view when an expense is picked for editing.
  useEffect(() => {
    if (!editing) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    formRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    amountRef.current?.focus({ preventScroll: true });
  }, [editing]);

  const refresh = () => Promise.all([loadList(), loadSummary()]);

  const flash = (message) => toast.success(message);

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

  // Deleting asks first, in a dialog; confirmDelete runs when the user agrees.
  const confirmDelete = async () => {
    const expense = toDelete;
    setToDelete(null);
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
    <div className="flex min-h-screen flex-col lg:flex-row">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <main className="mx-auto grid max-w-[1400px] grid-cols-1 gap-5 px-4 pt-6 pb-12 sm:px-6 lg:gap-6 lg:px-8 lg:pt-7">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                {greeting()}, {user?.name?.split(' ')[0]}
              </p>
              <p className="text-sm text-muted-foreground">Here is how {monthLabel(month)} is going.</p>
            </div>
            <div className="flex w-full items-center justify-between gap-3 sm:w-auto">
              <MonthSwitcher month={month} latest={thisMonth} onChange={changeMonth} />
              <Button variant="brand" size="lg" onClick={focusForm}>
                <Plus /> New expense
              </Button>
            </div>
          </header>

          <Alert onClose={() => setError('')}>{error}</Alert>

          <section
            id="overview"
            aria-labelledby="hero-title"
            className="glow-card grid grid-cols-1 gap-8 rounded-2xl border border-primary/30 p-5 sm:p-7 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] xl:p-8"
          >
            <BudgetHeadline key={month} summary={summary} month={month} today={today} onBudgetSave={handleBudgetSave} />
            <SpendingChart summary={summary} month={month} today={today} />
          </section>

          <StatCards summary={summary} month={month} today={today} />

          <div className="grid grid-cols-1 items-start gap-5 lg:gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
            <div id="expenses" className="order-2 min-w-0 xl:order-1">
              <ExpenseLedger
                data={list}
                loading={loading}
                month={month}
                categories={categories}
                filters={filters}
                onFiltersChange={changeFilters}
                onEdit={setEditing}
                onDelete={setToDelete}
                onShowMore={() => setShown((n) => Math.min(n + PAGE_SIZE, MAX_ITEMS))}
                pageSize={PAGE_SIZE}
                maxItems={MAX_ITEMS}
                editingId={editing?.id}
              />
            </div>
            <div className="order-1 grid min-w-0 grid-cols-1 gap-5 lg:gap-6 xl:sticky xl:top-6 xl:order-2">
              <div id="add-expense" ref={formRef}>
                <ExpenseForm
                  categories={categories}
                  expense={editing}
                  onSubmit={handleSubmit}
                  onCancel={() => setEditing(null)}
                  amountRef={amountRef}
                />
              </div>
              <CategoryBreakdown summary={summary} month={month} />
            </div>
          </div>
        </main>
      </div>

      <AlertDialog open={Boolean(toDelete)} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this expense?</AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete && `"${toDelete.title}" (${formatAmount(toDelete.amount)}) will be removed. This cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} variant="destructive">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
