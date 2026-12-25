import { useId, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  options: readonly SelectOption[];
  label?: string;
  error?: string;
  hint?: string;
  /**
   * Text of the empty first option (value `""`), e.g. "Selecciona una cohorte".
   * When omitted, no empty option is rendered.
   */
  placeholder?: string;
}

/**
 * Shared accessible native select with the same label, hint and error anatomy as `Input`.
 * Fully controlled through the standard `value` / `onChange` props.
 */
export function Select({
  options,
  label,
  error,
  hint,
  placeholder,
  id,
  className = '',
  ...props
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const describedById = error || hint ? `${selectId}-desc` : undefined;
  const isPlaceholderShown = placeholder !== undefined && props.value === '';

  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <label htmlFor={selectId} className="block text-sm font-medium text-fg">
          {label}
        </label>
      ) : null}

      <div className="relative flex items-center">
        <select
          id={selectId}
          aria-invalid={Boolean(error)}
          aria-describedby={describedById}
          className={`h-11 w-full appearance-none rounded-xl border bg-surface pr-10 pl-3.5 text-sm transition focus:ring-2 focus:ring-riwi-primary/25 focus:outline-none disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 ${
            isPlaceholderShown ? 'text-fg-muted' : 'text-fg'
          } ${
            error
              ? 'border-status-danger focus:border-status-danger'
              : 'border-subtle focus:border-riwi-primary'
          } ${className}`}
          {...props}
        >
          {placeholder !== undefined ? (
            <option value="" className="text-fg-muted">
              {placeholder}
            </option>
          ) : null}
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              className="bg-elevated text-fg"
            >
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          className="pointer-events-none absolute right-3.5 h-4 w-4 text-fg-muted"
          aria-hidden="true"
        />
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
