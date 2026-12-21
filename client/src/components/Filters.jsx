export default function Filters({ categories, filters, onChange, onReset }) {
  const set = (e) => onChange({ ...filters, [e.target.name]: e.target.value });
  const active = Object.values(filters).some(Boolean);

  return (
    <div className="filters" role="search">
      <input name="search" value={filters.search} onChange={set} placeholder="Search title…" aria-label="Search by title" />
      <select name="category" value={filters.category} onChange={set} aria-label="Filter by category">
        <option value="">All categories</option>
        {categories.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <input name="from" type="date" value={filters.from} onChange={set} aria-label="From date" />
      <input name="to" type="date" value={filters.to} onChange={set} aria-label="To date" />
      {active && (
        <button type="button" className="btn btn-ghost" onClick={onReset}>
          Clear
        </button>
      )}
    </div>
  );
}
