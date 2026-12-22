import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui';
import { CODERS_COPY } from '../constants/coders.constants';

interface CoderPaginationProps {
  page: number;
  totalPages: number;
  isDisabled?: boolean;
  onPageChange: (page: number) => void;
}

/** Previous/next pagination driven by the API `meta` block. */
export function CoderPagination({
  page,
  totalPages,
  isDisabled = false,
  onPageChange,
}: CoderPaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label={CODERS_COPY.paginationLabel}
      className="flex items-center justify-between gap-3 rounded-2xl border border-subtle bg-surface px-4 py-3 shadow-xs"
    >
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(page - 1)}
        disabled={isDisabled || page <= 1}
        leftIcon={<ChevronLeft className="h-4 w-4" aria-hidden="true" />}
      >
        {CODERS_COPY.previousPage}
      </Button>

      <p className="text-xs font-semibold text-fg-secondary" aria-live="polite">
        {CODERS_COPY.pageStatus(page, totalPages)}
      </p>

      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(page + 1)}
        disabled={isDisabled || page >= totalPages}
        rightIcon={<ChevronRight className="h-4 w-4" aria-hidden="true" />}
      >
        {CODERS_COPY.nextPage}
      </Button>
    </nav>
  );
}
