import { Pencil, Search, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from 'cn';
import { formatCurrency, toDateInput } from '../utils/format.js';
import { dayLabel, monthName } from '../utils/month.js';
import { catStyle, categoryIcon } from '../lib/categories.js';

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

// A native <select> styled to match shadcn's Input: keyboard and screen-reader behaviour stay native.
const selectClass =
  'h-9 w-full appearance-none rounded-md border border-input bg-input/30 bg-[url("data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%2712%27%20height=%2712%27%20viewBox=%270%200%2024%2024%27%20fill=%27none%27%20stroke=%27%2394a0b8%27%20stroke-width=%272.5%27%20stroke-linecap=%27round%27%3E%3Cpath%20d=%27m6%209%206%206%206-6%27/%3E%3C/svg%3E")] bg-[position:right_12px_center] bg-no-repeat py-1 pr-9 pl-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:w-44 [&_option]:bg-popover';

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
    <Card
      className="gap-0 overflow-hidden rounded-2xl py-0 shadow-[0_12px_32px_rgb(0_0_0/0.3)]"
      role="region"
      aria-labelledby="ledger-title"
      aria-busy={loading}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <div>
          <h2 id="ledger-title" className="font-display text-base font-bold">
            Expenses
          </h2>
          <p className="text-[13px] text-muted-foreground">{summaryLine}</p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row" role="search">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint" aria-hidden="true" />
            <Input
              type="search"
              name="search"
              value={filters.search}
              onChange={setFilter}
              placeholder="Search by title"
              aria-label="Search by title"
              className="pl-9 sm:w-56"
            />
          </div>
          <select className={selectClass} name="category" value={filters.category} onChange={setFilter} aria-label="Filter by category">
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!data && (
        <div className="grid gap-3 border-t px-6 py-5">
          <span className="sr-only">Loading expenses…</span>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-11 bg-white/5" />
          ))}
        </div>
      )}

      {data && total === 0 && (
        <div className="grid justify-items-center gap-2 border-t px-6 py-12 text-center text-sm text-muted-foreground">
          {filtered ? (
            <>
              <p className="font-semibold text-foreground">No expenses in {name} match these filters.</p>
              <Button variant="link" onClick={() => onFiltersChange({ search: '', category: '' })}>
                Clear filters
              </Button>
            </>
          ) : (
            <>
              <p className="font-semibold text-foreground">Nothing logged in {name} yet.</p>
              <p>Expenses you add show up here, grouped by day.</p>
            </>
          )}
        </div>
      )}

      {groups.map((group, index) => {
        // The oldest day shown may continue on the next page, so its total would be partial.
        const partial = hidden > 0 && index === groups.length - 1;
        return (
          <div key={group.day}>
            <div className="flex items-center justify-between border-y bg-white/[0.02] px-5 py-2 sm:px-6">
              <h3 className="text-xs font-bold text-muted-foreground">{dayLabel(group.day)}</h3>
              {!partial && <span className="figure text-xs text-muted-foreground">{formatCurrency(group.total)}</span>}
            </div>
            <ul className="divide-y divide-white/[0.04]">
              {group.items.map((e) => {
                const Icon = categoryIcon(e.category);
                return (
                  <li
                    key={e.id}
                    className={cn(
                      'group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-white/[0.025] sm:gap-4 sm:px-6',
                      e.id === editingId && 'bg-primary/10 shadow-[inset_3px_0_0_var(--primary)]'
                    )}
                    style={catStyle(e.category)}
                  >
                    <span
                      className="grid size-9 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--cat)_15%,transparent)] text-(--cat)"
                      aria-hidden="true"
                    >
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{e.title}</p>
                      <p className="truncate text-[13px] text-faint">
                        <span className="text-[color-mix(in_srgb,var(--cat)_60%,white)]">{e.category}</span>
                        {e.note && <> · {e.note}</>}
                      </p>
                    </div>
                    <span className="figure font-bold">{formatCurrency(e.amount)}</span>
                    <span className="flex gap-0.5 opacity-60 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                      <Button variant="ghost" size="icon-sm" onClick={() => onEdit(e)} aria-label={`Edit ${e.title}`}>
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => onDelete(e)}
                        aria-label={`Delete ${e.title}`}
                      >
                        <Trash2 />
                      </Button>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}

      {hidden > 0 &&
        (items.length < maxItems ? (
          <button
            type="button"
            className="w-full border-t py-4 text-sm font-bold text-primary transition-colors hover:bg-primary/10 disabled:opacity-60"
            onClick={onShowMore}
            disabled={loading}
          >
            Show {plural(Math.min(hidden, pageSize), 'older expense')}
          </button>
        ) : (
          <p className="border-t px-6 py-4 text-center text-[13px] text-muted-foreground">
            Showing the latest {items.length} of {total}. Search or pick a category to find older ones.
          </p>
        ))}
    </Card>
  );
}
