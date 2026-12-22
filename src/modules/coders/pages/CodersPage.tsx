import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, ErrorState } from '@/components/ui';
import { ApiClientError } from '@/services/api/api-client';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { CoderEmptyState } from '../components/CoderEmptyState';
import { CoderFilters } from '../components/CoderFilters';
import { CoderGrid, CoderGridSkeleton } from '../components/CoderGrid';
import { CoderPagination } from '../components/CoderPagination';
import { CoderSearchBar } from '../components/CoderSearchBar';
import {
  CODERS_COPY,
  CODERS_PAGE_SIZE,
  CODERS_SEARCH_DEBOUNCE_MS,
  EMPTY_CODER_FILTERS,
} from '../constants/coders.constants';
import { useCoderFilterOptions } from '../hooks/useCoderFilterOptions';
import { useExploreCoders } from '../hooks/useExploreCoders';
import type { CoderTextFilters } from '../types/coder.types';

/** Query param used by the global header search (MainLayout) to land here. */
const GLOBAL_SEARCH_PARAM = 'q';

function getErrorCopy(error: Error | null): { title: string; description: string } {
  if (error instanceof ApiClientError) {
    if (error.statusCode === 403) {
      return { title: CODERS_COPY.forbiddenTitle, description: CODERS_COPY.forbiddenDescription };
    }
    if (error.statusCode === 404) {
      return {
        title: CODERS_COPY.unavailableTitle,
        description: CODERS_COPY.unavailableDescription,
      };
    }
  }
  return { title: CODERS_COPY.errorTitle, description: CODERS_COPY.errorDescription };
}

interface CodersExplorerProps {
  initialSearch: string;
}

function CodersExplorer({ initialSearch }: CodersExplorerProps) {
  const [filters, setFilters] = useState<CoderTextFilters>({
    ...EMPTY_CODER_FILTERS,
    search: initialSearch,
  });

  // One debounced snapshot for all text filters: requests fire 300 ms after the
  // user stops typing, never on each keystroke.
  const debouncedFilters = useDebounce(filters, CODERS_SEARCH_DEBOUNCE_MS);
  const filtersKey = JSON.stringify(debouncedFilters);

  // The page belongs to a specific filter combination; when filters change the
  // stored key no longer matches and the page falls back to 1 without an effect.
  const [pageState, setPageState] = useState({ filtersKey, page: 1 });
  const page = pageState.filtersKey === filtersKey ? pageState.page : 1;

  const { data, error, isPending, isError, isFetching, isPlaceholderData, refetch } =
    useExploreCoders({ ...debouncedFilters, page, limit: CODERS_PAGE_SIZE });

  const filterOptions = useCoderFilterOptions(data);

  const hasFilterValues = (values: CoderTextFilters) =>
    Object.values(values).some((value) => value.trim() !== '');
  // Applied filters decide the empty-state copy; typed ones decide the "clear" action.
  const hasActiveFilters = hasFilterValues(debouncedFilters);
  const hasTypedFilters = hasFilterValues(filters);
  const isDebouncing = JSON.stringify(filters) !== filtersKey;

  const updateFilter = (field: keyof CoderTextFilters) => (value: string) =>
    setFilters((previous) => ({ ...previous, [field]: value }));

  const clearFilters = () => setFilters(EMPTY_CODER_FILTERS);

  const goToPage = (nextPage: number) => {
    setPageState({ filtersKey, page: nextPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderResults = () => {
    if (isPending) return <CoderGridSkeleton />;

    if (isError) {
      const copy = getErrorCopy(error);
      return (
        <ErrorState
          title={copy.title}
          description={copy.description}
          onRetry={() => void refetch()}
        />
      );
    }

    if (data.data.length === 0) {
      return <CoderEmptyState hasActiveFilters={hasActiveFilters} onClearFilters={clearFilters} />;
    }

    return (
      <div className="space-y-5">
        <CoderGrid coders={data.data} isStale={isPlaceholderData} />
        <CoderPagination
          page={data.meta.page}
          totalPages={data.meta.totalPages}
          isDisabled={isFetching}
          onPageChange={goToPage}
        />
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-[28px]">
          {CODERS_COPY.title}
        </h1>
        <p className="max-w-3xl text-sm text-fg-secondary">{CODERS_COPY.description}</p>
      </header>

      <Card padding="none" className="space-y-4 p-4 sm:p-5">
        <CoderSearchBar value={filters.search} onChange={updateFilter('search')} />
        <CoderFilters
          group={filters.group}
          skill={filters.skill}
          options={filterOptions}
          hasActiveFilters={hasTypedFilters}
          total={data && !isPlaceholderData ? data.meta.total : null}
          isUpdating={isDebouncing || (isFetching && !isPending)}
          onGroupChange={updateFilter('group')}
          onSkillChange={updateFilter('skill')}
          onClearAll={clearFilters}
        />
      </Card>

      <section aria-label={CODERS_COPY.title}>{renderResults()}</section>
    </div>
  );
}

/**
 * HU-13: cohort directory. The explorer is keyed by the global search term so
 * a new search from the header resets the local filter state.
 */
export function CodersPage() {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get(GLOBAL_SEARCH_PARAM) ?? '';

  return <CodersExplorer key={initialSearch} initialSearch={initialSearch} />;
}
