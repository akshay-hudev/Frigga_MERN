import { formatCurrency, toDateInput } from '../utils/format.js';
import { dayLabel, monthName } from '../utils/month.js';

/** Consecutive expenses on the same day, in the order the API returns them (newest first). */
export function groupByDay(items) {
  const groups = [];
  for (const expense of items) {
    const day = toDateInput(expense.date);
    let group = groups[groups.length - 1];
    if (!group || group.day !== day) {
      group = { day, total: 0, items: [] };
      groups.push(group);
    }
    group.items.push(expense);
    group.total += expense.amount;
  }
  return groups;
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/**
 * The month's expenses grouped by day, newest first. Shows `data.items` and offers
 * to load older ones until `maxItems`; beyond that the user narrows the list instead.
 * `data.filtered` says whether those items were loaded with a search or category.
 */
export default function ExpenseLedger({
  data,
  loading,
  month,
  categories,
  filters,
  onFiltersChange,
  onEdit,
  onDelete,
  onShowMore,
  pageSize,
  maxItems,
  editingId,
}) {
  const name = monthName(month);
  // Describe the list on screen, which may still be the one from before a filter changed.
  const filtered = Boolean(data?.filtered);
  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const hidden = total - items.length;
  const groups = groupByDay(items);
  const setFilter = (e) => onFiltersChange({ ...filters, [e.target.name]: e.target.value });

  let summaryLine = 'Loading…';
  if (data) summaryLine = filtered ? `${total} matching in ${name}` : `${total} in ${name}`;

  return (
    <section className="panel ledger" aria-labelledby="ledger-title" aria-busy={loading}>
      <div className="ledger-head">
        <div>
          <h2 id="ledger-title" className="panel-title">
            Expenses
          </h2>
          <p className="panel-sub">{summaryLine}</p>
        </div>
        <div className="ledger-filters" role="search">
          <input
            className="control"
            type="search"
            name="search"
            value={filters.search}
            onChange={setFilter}
            placeholder="Search by title"
            aria-label="Search by title"
          />
          <select className="control" name="category" value={filters.category} onChange={setFilter} aria-label="Filter by category">
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!data && <p className="ledger-empty">Loading expenses…</p>}

      {data && total === 0 && (
        <div className="ledger-empty">
          {filtered ? (
            <>
              <p className="empty-title">No expenses in {name} match these filters.</p>
              <button type="button" className="link-btn" onClick={() => onFiltersChange({ search: '', category: '' })}>
                Clear filters
              </button>
            </>
          ) : (
            <>
              <p className="empty-title">Nothing logged in {name} yet.</p>
              <p>Expenses you add show up here, grouped by day.</p>
            </>
          )}
        </div>
      )}

      {groups.map((group, index) => {
        // The oldest day shown may continue on the next page, so its total would be partial.
        const partial = hidden > 0 && index === groups.length - 1;
        return (
          <div key={group.day} className="day">
            <div className="day-head">
              <h3>{dayLabel(group.day)}</h3>
              {!partial && <span className="day-total">{formatCurrency(group.total)}</span>}
            </div>
            <ul className="ledger-rows">
              {group.items.map((e) => (
                <li key={e.id} className={`ledger-row${e.id === editingId ? ' is-editing' : ''}`}>
                  <div className="ledger-main">
                    <span className="ledger-title">{e.title}</span>
                    {e.note && <span className="ledger-note">{e.note}</span>}
                  </div>
                  <span className="cat-tag" style={{ '--cat': `var(--cat-${e.category.toLowerCase()})` }}>
                    <span className="cat-dot" aria-hidden="true" />
                    {e.category}
                  </span>
                  <span className="ledger-amount">{formatCurrency(e.amount)}</span>
                  <span className="ledger-actions">
                    <button type="button" className="link-btn link-quiet" onClick={() => onEdit(e)} aria-label={`Edit ${e.title}`}>
                      Edit
                    </button>
                    <button type="button" className="link-btn link-danger" onClick={() => onDelete(e)} aria-label={`Delete ${e.title}`}>
                      Delete
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}

      {hidden > 0 &&
        (items.length < maxItems ? (
          <button type="button" className="ledger-more" onClick={onShowMore} disabled={loading}>
            Show {plural(Math.min(hidden, pageSize), 'older expense')}
          </button>
        ) : (
          <p className="ledger-cap">
            Showing the latest {items.length} of {total}. Search or pick a category to find older ones.
          </p>
        ))}
    </section>
  );
}
