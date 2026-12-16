import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
}

/**
 * Shared accessible text input with label, hint, error message, and icon slots.
 */
export function Input({
  label,
  error,
  hint,
  leftIcon,
  rightElement,
  id,
  className = '',
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedById = error || hint ? `${inputId}-desc` : undefined;

  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <label htmlFor={inputId} className="block text-sm font-medium text-fg">
          {label}
        </label>
      ) : null}

      <div className="relative flex items-center">
        {leftIcon ? (
          <span className="pointer-events-none absolute left-3.5 text-fg-muted" aria-hidden="true">
            {leftIcon}
          </span>
        ) : null}

        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={describedById}
          className={`h-11 w-full rounded-xl border bg-surface text-sm text-fg placeholder:text-fg-muted transition focus:outline-none focus:ring-2 focus:ring-riwi-primary/25 ${
            error
              ? 'border-status-danger focus:border-status-danger'
              : 'border-subtle focus:border-riwi-primary'
          } ${leftIcon ? 'pl-10' : 'px-3.5'} ${rightElement ? 'pr-10' : 'pr-3.5'} ${className}`}
          {...props}
        />

        {rightElement ? (
          <div className="absolute right-2.5 flex items-center">{rightElement}</div>
        ) : null}
      </div>

      {error ? (
        <p id={describedById} className="text-xs font-medium text-status-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={describedById} className="text-xs text-fg-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
