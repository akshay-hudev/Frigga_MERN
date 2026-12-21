import { formatCurrency, formatDate } from '../utils/format.js';

export default function ExpenseList({ data, loading, onEdit, onDelete, onPage }) {
  if (loading && !data) return <p className="muted">Loading expenses…</p>;
  if (!data || data.items.length === 0) {
    return <p className="empty">No expenses found. Add your first one, or clear the filters.</p>;
  }

  return (
    <>
      <div className="table-wrap" aria-busy={loading}>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Title</th>
              <th>Category</th>
              <th className="num">Amount</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {data.items.map((e) => (
              <tr key={e.id}>
                <td>{formatDate(e.date)}</td>
                <td>
                  {e.title}
                  {e.note && <div className="muted small">{e.note}</div>}
                </td>
                <td>
                  <span className={`tag tag-${e.category.toLowerCase()}`}>{e.category}</span>
                </td>
                <td className="num">{formatCurrency(e.amount)}</td>
                <td className="row-actions">
                  <button type="button" className="btn btn-link" onClick={() => onEdit(e)}>
                    Edit
                  </button>
                  <button type="button" className="btn btn-link danger" onClick={() => onDelete(e)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.totalPages > 1 && (
        <nav className="pagination" aria-label="Pagination">
          <button type="button" className="btn btn-ghost" disabled={data.page <= 1} onClick={() => onPage(data.page - 1)}>
            ← Prev
          </button>
          <span className="muted">
            Page {data.page} of {data.totalPages} · {data.total} expenses
          </span>
          <button type="button" className="btn btn-ghost" disabled={data.page >= data.totalPages} onClick={() => onPage(data.page + 1)}>
            Next →
          </button>
        </nav>
      )}
    </>
  );
}
