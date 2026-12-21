import { Link } from 'react-router-dom';
import { IndianRupee } from 'lucide-react';
import { cn } from 'cn';

/** The ₹ mark and wordmark. */
export default function Brand({ className }) {
  return (
    <Link to="/" className={cn('inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight', className)}>
      <span className="bg-brand grid size-9 place-items-center rounded-[11px] text-white shadow-[0_6px_20px_rgb(91_120_255/0.45)]" aria-hidden="true">
        <IndianRupee className="size-[18px]" strokeWidth={2.5} />
      </span>
      SpendWise
    </Link>
  );
}
