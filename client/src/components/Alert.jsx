import { CircleAlert, X } from 'lucide-react';
import { cn } from 'cn';

/** An error message with an optional dismiss button. Renders nothing when there is no message. */
export default function Alert({ type = 'error', children, onClose, className }) {
  if (!children) return null;
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-red-200',
        className
      )}
      role={type === 'error' ? 'alert' : 'status'}
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
      <span className="flex-1">{children}</span>
      {onClose && (
        <button type="button" className="rounded-sm text-red-200/70 hover:text-red-100" onClick={onClose} aria-label="Dismiss">
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
