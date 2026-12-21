import { useId } from 'react';
import { Area, AreaChart, CartesianGrid, ReferenceDot, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip } from '@/components/ui/chart';
import { Skeleton } from '@/components/ui/skeleton';
import { formatAmount } from '../utils/format.js';
import { monthName, shortDayLabel } from '../utils/month.js';
import { compactRupees, spendingSeries } from '../utils/series.js';

const config = {
  total: { label: 'Spent so far', color: 'var(--chart-1)' },
  pace: { label: 'Even pace', color: 'var(--chart-3)' },
};

function Row({ label, value, swatch }) {
  return (
    <div className="flex items-center justify-between gap-6">
      <span className="flex items-center gap-2 text-muted-foreground">
        {swatch && <span className="size-2 rounded-full" style={{ background: swatch }} aria-hidden="true" />}
        {label}
      </span>
      <span className="figure font-semibold text-foreground">{value}</span>
    </div>
  );
}

function SpendTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="grid min-w-44 gap-1.5 rounded-lg border bg-popover/95 px-3 py-2.5 text-xs shadow-xl backdrop-blur">
      <p className="font-semibold text-foreground">{shortDayLabel(p.date)}</p>
      {p.total !== null && <Row label="That day" value={formatAmount(p.spent)} />}
      {p.total !== null && <Row label="Spent so far" value={formatAmount(p.total)} swatch="var(--chart-1)" />}
      {p.pace !== null && <Row label="Even pace" value={formatAmount(p.pace)} swatch="var(--chart-3)" />}
    </div>
  );
}

/**
 * The running total for the month against an even spread of the budget (the dashed
 * line). Above the line means spending is ahead of the calendar.
 */
export default function SpendingChart({ summary, month, today }) {
  const gradientId = `spent-fill-${useId().replace(/:/g, '')}`;

  if (!summary) {
    return (
      <div className="grid gap-3" aria-busy="true">
        <Skeleton className="h-5 w-48 bg-white/8" />
        <Skeleton className="h-[240px] w-full bg-white/6" />
      </div>
    );
  }

  const data = spendingSeries(summary, month, today);
  const last = [...data].reverse().find((p) => p.total !== null);
  const days = data.length;
  const hasBudget = Boolean(summary.budget);

  return (
    <div id="activity" className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold">{hasBudget ? 'Spending against an even pace' : 'Spending through the month'}</h2>
          <p className="text-[13px] text-muted-foreground">Running total for {monthName(month)}</p>
        </div>
        <div className="flex gap-4 text-xs text-muted-foreground" aria-hidden="true">
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded-full bg-chart-1" /> Spent so far
          </span>
          {hasBudget && (
            <span className="flex items-center gap-1.5">
              <span className="h-0 w-4 border-t-2 border-dashed border-chart-3" /> Even pace
            </span>
          )}
        </div>
      </div>

      <ChartContainer
        config={config}
        className="aspect-auto h-[240px] w-full"
        role="img"
        aria-label={`Running total of spending in ${monthName(month)}${last ? `: ${formatAmount(last.total)} by ${shortDayLabel(last.date)}` : ''}`}
      >
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-total)" stopOpacity={0.55} />
              <stop offset="100%" stopColor="var(--color-total)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 5" stroke="rgb(148 160 184 / 0.14)" />
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            ticks={[1, 5, 10, 15, 20, 25, days]}
            interval={0}
          />
          <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={compactRupees} />
          <ChartTooltip cursor={{ stroke: 'rgb(255 255 255 / 0.25)', strokeDasharray: '3 3' }} content={<SpendTooltip />} />
          {hasBudget && (
            <Area
              dataKey="pace"
              type="linear"
              stroke="var(--color-pace)"
              strokeWidth={1.5}
              strokeDasharray="6 5"
              fill="none"
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />
          )}
          <Area
            dataKey="total"
            type="monotone"
            stroke="var(--color-total)"
            strokeWidth={2.5}
            fill={`url(#${gradientId})`}
            dot={false}
            activeDot={{ r: 5, fill: 'var(--color-total)', stroke: '#fff', strokeWidth: 2 }}
            style={{ filter: 'drop-shadow(0 0 10px rgb(139 124 255 / 0.55))' }}
            animationDuration={900}
          />
          {last && month === today.slice(0, 7) && (
            <ReferenceDot x={last.day} y={last.total} r={5} fill="#fff" stroke="var(--color-total)" strokeWidth={3} />
          )}
        </AreaChart>
      </ChartContainer>
    </div>
  );
}
