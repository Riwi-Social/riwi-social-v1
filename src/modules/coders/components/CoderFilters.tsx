import { useId } from 'react';
import { ChevronDown, FilterX, Loader2, SlidersHorizontal, X } from 'lucide-react';
import { CODERS_COPY } from '../constants/coders.constants';
import type { CoderFilterOptions } from '../hooks/useCoderFilterOptions';

interface FilterFieldProps {
  label: string;
  placeholder: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}

/**
 * Compact select-looking field. It accepts free text (the API matches partial,
 * case-insensitive names) and suggests values already returned by the API.
 */
function FilterField({ label, placeholder, value, options, onChange }: FilterFieldProps) {
  const inputId = useId();
  const listId = `${inputId}-options`;

  return (
    <div className="relative flex min-w-0 flex-1 items-center sm:w-44 sm:flex-none">
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <input
        id={inputId}
        type="text"
        list={listId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="h-10 w-full rounded-lg border border-subtle bg-surface pr-8 pl-3 text-xs font-semibold text-fg placeholder:text-fg placeholder:opacity-80 transition hover:border-riwi-primary/40 focus:border-riwi-primary focus:ring-3 focus:ring-riwi-primary/15 focus:outline-none"
      />
      <datalist id={listId}>
        {options.map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>
      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={`${CODERS_COPY.clearFilters}: ${label}`}
          className="absolute right-2 rounded p-0.5 text-fg-muted transition hover:text-fg focus-visible:outline-2 focus-visible:outline-riwi-primary"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : (
        <ChevronDown
          className="pointer-events-none absolute right-2.5 h-4 w-4 text-fg-secondary"
          aria-hidden="true"
        />
      )}
    </div>
  );
}

interface CoderFiltersProps {
  group: string;
  skill: string;
  options: CoderFilterOptions;
  hasActiveFilters: boolean;
  total: number | null;
  isUpdating: boolean;
  onGroupChange: (value: string) => void;
  onSkillChange: (value: string) => void;
  onClearAll: () => void;
}

/** Filter row: clan/route and skill filters, "clear all" action and result count. */
export function CoderFilters({
  group,
  skill,
  options,
  hasActiveFilters,
  total,
  isUpdating,
  onGroupChange,
  onSkillChange,
  onClearAll,
}: CoderFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-fg-secondary">
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          {CODERS_COPY.filtersLabel}
        </span>

        <div className="flex w-full gap-2.5 sm:w-auto">
          <FilterField
            label={CODERS_COPY.groupLabel}
            placeholder={CODERS_COPY.groupPlaceholder}
            value={group}
            options={options.groups}
            onChange={onGroupChange}
          />
          <FilterField
            label={CODERS_COPY.skillLabel}
            placeholder={CODERS_COPY.skillPlaceholder}
            value={skill}
            options={options.skills}
            onChange={onSkillChange}
          />
        </div>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-riwi-primary transition hover:bg-riwi-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary"
          >
            <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
            {CODERS_COPY.clearFilters}
          </button>
        ) : null}
      </div>

      <p className="flex items-center gap-1.5 self-end text-xs text-fg-muted sm:self-auto" aria-live="polite">
        {isUpdating ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            <span className="sr-only">{CODERS_COPY.updating}</span>
          </>
        ) : null}
        {total !== null ? CODERS_COPY.resultsCount(total) : null}
      </p>
    </div>
  );
}
