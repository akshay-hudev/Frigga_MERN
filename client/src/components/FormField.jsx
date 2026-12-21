import { Label } from '@/components/ui/label';
import { cn } from 'cn';

/** Label, control and message for one input. The control should use `${name}-error` / `${name}-hint` in aria-describedby. */
export default function FormField({ label, name, error, hint, className, children }) {
  return (
    <div className={cn('grid gap-2', className)}>
      <Label htmlFor={name} className="text-[13px] font-semibold text-muted-foreground">
        {label}
      </Label>
      {children}
      {error ? (
        <p className="text-[13px] text-destructive" id={`${name}-error`} role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p className="text-[13px] text-faint" id={`${name}-hint`}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}
