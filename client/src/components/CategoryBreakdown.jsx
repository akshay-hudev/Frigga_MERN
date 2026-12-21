import { useState } from 'react';
import { Pie, PieChart } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip } from '@/components/ui/chart';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from 'cn';
import { formatAmount, formatCurrency } from '../utils/format.js';
import { monthName } from '../utils/month.js';
import { catStyle, categoryColor, categoryIcon } from '../lib/categories.js';

function SliceTooltip({ active, payload, total }) {
  if (!active || !payload?.length) return null;
  const { category, total: amount, count } = payload[0].payload;
  return (
    <div className="rounded-lg border bg-popover/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      <p className="font-semibold">{category}</p>
      <p className="text-muted-foreground">
        {formatAmount(amount)} · {Math.round((amount / total) * 100)}% · {count} {count === 1 ? 'expense' : 'expenses'}
      </p>
    </div>
  );
}

/** Spending per category for the month: a donut with the total in the middle, and a list largest first. */
export default function CategoryBreakdown({ summary, month }) {
  const [hovered, setHovered] = useState(null);
  const rows = summary?.byCategory ?? [];
  const total = rows.reduce((sum, r) => sum + r.total, 0);
  const data = rows.map((r) => ({ ...r, fill: categoryColor(r.category) }));

  return (
    <Card className="gap-4 rounded-2xl shadow-[0_12px_32px_rgb(0_0_0/0.3)]" role="region" aria-labelledby="breakdown-title">
      <CardHeader>
        <CardTitle id="breakdown-title" className="font-display text-base">
          Where it went
        </CardTitle>
        <CardDescription>{summary ? `${monthName(month)} by category` : 'Loading…'}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        {!summary && <Skeleton className="mx-auto size-44 rounded-full bg-white/6" />}
        {summary && rows.length === 0 && <p className="text-sm text-muted-foreground">Nothing spent in {monthName(month)} yet.</p>}
        {rows.length > 0 && (
          <>
            <div className="relative mx-auto size-44">
              <ChartContainer config={{}} className="aspect-square size-44" role="img" aria-label={`Spending by category in ${monthName(month)}`}>
                <PieChart>
                  <ChartTooltip cursor={false} content={<SliceTooltip total={total} />} />
                  <Pie
                    data={data}
                    dataKey="total"
                    nameKey="category"
                    innerRadius={60}
                    outerRadius={84}
                    paddingAngle={rows.length > 1 ? 2.5 : 0}
                    cornerRadius={4}
                    stroke="none"
                    onMouseEnter={(_, i) => setHovered(rows[i].category)}
                    onMouseLeave={() => setHovered(null)}
                  />
                </PieChart>
              </ChartContainer>
              <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
                <span className="figure text-[15px] font-bold">{formatAmount(total)}</span>
                <span className="text-xs text-faint">total</span>
              </div>
            </div>

            <ul className="grid gap-3">
              {rows.map((r) => {
                const Icon = categoryIcon(r.category);
                const pct = Math.round((r.total / total) * 100);
                return (
                  <li
                    key={r.category}
                    className={cn('grid gap-1.5 transition-opacity', hovered && hovered !== r.category && 'opacity-40')}
                    style={catStyle(r.category)}
                    onMouseEnter={() => setHovered(r.category)}
                    onMouseLeave={() => setHovered(null)}
                  >
                    <div className="flex items-center gap-2.5 text-[13px]">
                      <Icon className="size-3.5 text-(--cat)" aria-hidden="true" />
                      <span className="flex-1 truncate font-medium">{r.category}</span>
                      <span className="text-xs text-faint">{pct}%</span>
                      <span className="figure w-24 text-right font-semibold">{formatCurrency(r.total)}</span>
                    </div>
                    <div className="h-1 rounded-full bg-white/6" aria-hidden="true">
                      <div className="h-full rounded-full bg-(--cat) shadow-[0_0_8px_var(--cat)]" style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
}
