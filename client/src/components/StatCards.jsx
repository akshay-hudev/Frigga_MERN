import { CalendarDays, ReceiptText, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatAmount, formatRounded } from '../utils/format.js';
import { budgetPace } from '../utils/pace.js';
import { monthName } from '../utils/month.js';

const TONES = {
  violet: '#8b7cff',
  mint: 'var(--positive)',
  red: 'var(--destructive)',
  cyan: '#3dd6f5',
  amber: 'var(--warning)',
};

/** Caption under the Left card: past months read in the past tense. */
function leftNote(pace, over, month) {
  if (!pace.hasBudget) return 'No budget set';
  if (over) return 'Spending is past the budget';
  return pace.timing === 'past' ? `Unspent in ${monthName(month)}` : 'Still available this month';
}

/** Four headline numbers for the month: spent, left, daily allowance and how many expenses. */
export default function StatCards({ summary, month, today }) {
  if (!summary) {
    return (
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4" aria-busy="true">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[124px] rounded-2xl bg-card" />
        ))}
      </div>
    );
  }

  const pace = budgetPace({ month, budget: summary.budget, spent: summary.total }, today);
  const biggest = summary.byCategory[0];
  const over = pace.hasBudget && pace.remaining < 0;

  const cards = [
    {
      icon: Wallet,
      label: 'Spent',
      value: formatAmount(summary.total),
      note: pace.hasBudget ? `${pace.usedPct}% of ${formatRounded(summary.budget)}` : `in ${monthName(month)}`,
      tone: 'violet',
    },
    {
      icon: over ? TrendingUp : TrendingDown,
      label: over ? 'Over budget' : 'Left',
      value: pace.hasBudget ? formatAmount(Math.abs(pace.remaining)) : '—',
      note: leftNote(pace, over, month),
      tone: over ? 'red' : 'mint',
    },
    {
      icon: CalendarDays,
      label: 'Per day',
      value: pace.perDay ? formatRounded(pace.perDay) : '—',
      note: pace.perDay ? `for the ${pace.daysLeft} days left` : pace.timing === 'past' ? 'Month is over' : 'Nothing left to spread',
      tone: 'cyan',
    },
    {
      icon: ReceiptText,
      label: 'Expenses',
      value: String(summary.count),
      note: biggest ? `Most on ${biggest.category}` : 'Nothing logged yet',
      tone: 'amber',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">
      {cards.map(({ icon: Icon, label, value, note, tone }) => (
        <Card
          key={label}
          className="relative gap-0 overflow-hidden rounded-2xl p-4 shadow-[0_12px_32px_rgb(0_0_0/0.3)] sm:p-5"
          style={{ '--tone': TONES[tone] }}
        >
          {/* A soft glow in the card's colour, top right. */}
          <span
            className="pointer-events-none absolute -top-12 -right-12 size-32 rounded-full bg-(--tone) opacity-[0.13] blur-2xl"
            aria-hidden="true"
          />
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--tone)_16%,transparent)] text-(--tone)">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <span className="text-[13px] font-semibold text-muted-foreground">{label}</span>
          </div>
          <p className="figure mt-3 text-xl font-bold sm:text-[26px] sm:leading-8">{value}</p>
          <p className="mt-1 text-[13px] text-faint">{note}</p>
        </Card>
      ))}
    </div>
  );
}
