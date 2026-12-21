import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { monthLabel } from '../utils/format.js';
import { shiftMonth } from '../utils/month.js';

/** Steps through months. Months after `latest` cannot hold expenses yet, so "next" stops there. */
export default function MonthSwitcher({ month, latest, onChange }) {
  return (
    <div className="flex items-center gap-1 rounded-xl border bg-card/80 p-1" role="group" aria-label="Month">
      <Button variant="ghost" size="icon-sm" onClick={() => onChange(shiftMonth(month, -1))} aria-label="Previous month">
        <ChevronLeft />
      </Button>
      <span className="min-w-32 text-center text-sm font-bold" aria-live="polite">
        {monthLabel(month)}
      </span>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => onChange(shiftMonth(month, 1))}
        disabled={month >= latest}
        aria-label="Next month"
      >
        <ChevronRight />
      </Button>
    </div>
  );
}
