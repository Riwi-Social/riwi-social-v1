import { FilterX, SearchX, Users } from 'lucide-react';
import { Button, EmptyState } from '@/components/ui';
import { CODERS_COPY } from '../constants/coders.constants';

interface CoderEmptyStateProps {
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

/** Distinguishes an empty cohort from a search/filter without matches. */
export function CoderEmptyState({ hasActiveFilters, onClearFilters }: CoderEmptyStateProps) {
  if (!hasActiveFilters) {
    return (
      <EmptyState
        icon={<Users className="h-5 w-5" aria-hidden="true" />}
        title={CODERS_COPY.emptyTitle}
        description={CODERS_COPY.emptyDescription}
        className="py-14"
      />
    );
  }

  return (
    <EmptyState
      icon={<SearchX className="h-5 w-5" aria-hidden="true" />}
      title={CODERS_COPY.noResultsTitle}
      description={CODERS_COPY.noResultsDescription}
      className="py-14"
      action={
        <Button
          variant="secondary"
          size="sm"
          onClick={onClearFilters}
          leftIcon={<FilterX className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          {CODERS_COPY.clearFilters}
        </Button>
      }
    />
  );
}
