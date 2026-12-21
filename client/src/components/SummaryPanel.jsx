import { useState } from 'react';
import { formatCurrency, monthLabel } from '../utils/format.js';

export default function SummaryPanel({ summary, month, onMonthChange, onBudgetSave }) {
  const [editing, setEditing] = useState(false);
  const [budget, setBudget] = useState('');
  const [error, setError] = useState('');

  if (!summary) return <div className="card muted">Loading summary…</div>;

  const pct = summary.budget > 0 ? Math.min(100, Math.round((summary.total / summary.budget) * 100)) : 0;
  const max = Math.max(...summary.byCategory.map((c) => c.total), 1);

  const startEdit = () => {
    setBudget(summary.budget ? String(summary.budget) : '');
    setError('');
    setEditing(true);
  };

  const saveBudget = async (e) => {
    e.preventDefault();
    const n = Number(budget);
    if (budget === '' || Number.isNaN(n) || n < 0) return setError('Enter 0 or a positive amount');
    try {
      await onBudgetSave(n);
      setEditing(false);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="card summary" aria-label="Monthly summary">
      <div className="summary-head">
        <h2>{monthLabel(month)}</h2>
        <input type="month" value={month} onChange={(e) => e.target.value && onMonthChange(e.target.value)} aria-label="Select month" />
      </div>

      <div className="stats">
        <div>
          <span className="muted small">Spent</span>
          <strong className="big">{formatCurrency(summary.total)}</strong>
          <span className="muted small">{summary.count} expenses</span>
        </div>
        <div>
          <span className="muted small">Budget</span>
          {editing ? (
            <form onSubmit={saveBudget} className="inline-form">
              <input type="number" min="0" step="100" value={budget} onChange={(e) => setBudget(e.target.value)} aria-label="Monthly budget" autoFocus />
              <button className="btn btn-primary btn-sm" type="submit">Save</button>
              <button className="btn btn-ghost btn-sm" type="button" onClick={() => setEditing(false)}>Cancel</button>
            </form>
          ) : (
            <span className="budget-value">
              <strong className="big">{summary.budget ? formatCurrency(summary.budget) : 'Not set'}</strong>
              <button type="button" className="btn btn-link btn-xs" onClick={startEdit}>
                {summary.budget ? 'Change' : 'Set budget'}
              </button>
            </span>
          )}
          {error && <small className="error-text" role="alert">{error}</small>}
          {summary.remaining !== null && !editing && (
            <span className={`small ${summary.overBudget ? 'danger' : 'ok'}`}>
              {summary.overBudget ? `${formatCurrency(-summary.remaining)} over budget` : `${formatCurrency(summary.remaining)} left`}
            </span>
          )}
        </div>
      </div>

      {summary.budget > 0 && (
        <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Budget used">
          <div className={`progress-bar ${summary.overBudget ? 'over' : pct >= 80 ? 'warn' : ''}`} style={{ width: `${pct}%` }} />
        </div>
      )}

      <h3>By category</h3>
      {summary.byCategory.length === 0 ? (
        <p className="muted small">No spending recorded this month.</p>
      ) : (
        <ul className="bars">
          {summary.byCategory.map((c) => (
            <li key={c.category}>
              <span className="bar-label">{c.category}</span>
              <span className="bar-track">
                <span className={`bar-fill tag-${c.category.toLowerCase()}`} style={{ width: `${(c.total / max) * 100}%` }} />
              </span>
              <span className="num small">{formatCurrency(c.total)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
