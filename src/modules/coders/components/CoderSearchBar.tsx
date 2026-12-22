import { useId } from 'react';
import { Search, X } from 'lucide-react';
import { CODERS_COPY } from '../constants/coders.constants';

interface CoderSearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

/**
 * Name search input. It updates local state on every keystroke; the request is
 * debounced by the page, so typing never fires one request per key.
 */
export function CoderSearchBar({ value, onChange }: CoderSearchBarProps) {
  const inputId = useId();

  return (
    <div className="group relative flex items-center">
      <label htmlFor={inputId} className="sr-only">
        {CODERS_COPY.searchLabel}
      </label>
      <Search
        className="pointer-events-none absolute left-4 h-[18px] w-[18px] text-fg-muted transition-colors group-focus-within:text-riwi-primary"
        aria-hidden="true"
      />
      <input
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={CODERS_COPY.searchPlaceholder}
        autoComplete="off"
        className="h-12 w-full rounded-xl border border-subtle bg-app pr-11 pl-11 text-sm text-fg placeholder:text-fg-muted transition focus:border-riwi-primary focus:bg-surface focus:ring-3 focus:ring-riwi-primary/15 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={CODERS_COPY.clearSearch}
          title={CODERS_COPY.clearSearch}
          className="absolute right-3 rounded-lg p-1 text-fg-muted transition hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
