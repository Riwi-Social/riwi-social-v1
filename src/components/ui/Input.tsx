import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';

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
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    error,
    hint,
    leftIcon,
    rightElement,
    id,
    className = '',
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedById = error || hint ? `${inputId}-desc` : undefined;

  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <label htmlFor={inputId} className="block text-sm font-semibold text-fg">
          {label}
        </label>
      ) : null}

      <div className="group relative flex items-center">
        {leftIcon ? (
          <span
            className={`pointer-events-none absolute left-3.5 transition-colors ${
              error
                ? 'text-status-danger'
                : 'text-fg-muted group-focus-within:text-riwi-primary'
            }`}
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        ) : null}

        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={describedById}
          className={`h-11 w-full rounded-xl border bg-surface text-sm text-fg placeholder:text-fg-muted transition focus:outline-none focus:ring-3 focus:ring-riwi-primary/15 ${
            error
              ? 'border-status-danger focus:border-status-danger focus:ring-status-danger/15'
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
});
