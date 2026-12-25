import { useId, type SelectHTMLAttributes } from 'react';

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
}

/** Native select matching the shared Input primitive. */
export function SelectField({ label, error, children, ...props }: SelectFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="w-full space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-fg">
        {label}
      </label>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`h-11 w-full cursor-pointer rounded-xl border bg-surface px-3.5 text-sm text-fg transition focus:outline-none focus:ring-3 focus:ring-riwi-primary/15 disabled:cursor-not-allowed ${
          error ? 'border-status-danger' : 'border-subtle focus:border-riwi-primary'
        }`}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-status-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
