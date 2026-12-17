import type { ReactNode } from 'react';
import { EmptyState, ErrorState } from '@/components/ui';

export type AcademicListStatus = 'loading' | 'error' | 'ready';

interface AcademicListStateProps {
  status: AcademicListStatus;
  /** Only relevant when `status` is `ready`. */
  isEmpty: boolean;
  /** Placeholder rendered while loading (e.g. a grid of skeleton cards). */
  skeleton: ReactNode;
  emptyTitle: string;
  emptyDescription?: string;
  /** Optional empty-state action (e.g. "Crear cohorte"); omit it for read-only users. */
  emptyAction?: ReactNode;
  errorTitle?: string;
  onRetry?: () => void;
  children: ReactNode;
}

/**
 * Standard loading / empty / error handling for each async section
 * (`Skeleton`, `EmptyState`, `ErrorState` from the Design System).
 */
export function AcademicListState({
  status,
  isEmpty,
  skeleton,
  emptyTitle,
  emptyDescription,
  emptyAction,
  errorTitle,
  onRetry,
  children,
}: AcademicListStateProps) {
  if (status === 'loading') {
    return (
      <div role="status" aria-label="Cargando">
        {skeleton}
      </div>
    );
  }

  if (status === 'error') {
    return <ErrorState title={errorTitle} onRetry={onRetry} />;
  }

  if (isEmpty) {
    return (
      <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
    );
  }

  return <>{children}</>;
}
