import { EmptyState, ErrorState, Skeleton } from '@/components/ui';
import type { useCohortCoders } from '../hooks/useLifecycle';
import { UserStatusBadge } from './UserStatusBadge';

interface CohortCoderListProps {
  coders: ReturnType<typeof useCohortCoders>;
  isSelectable: boolean;
  excludedIds: string[];
  onToggle: (userId: string) => void;
}

/** CODERs of a cohort; while it is active they can be marked to be excluded. */
export function CohortCoderList({
  coders,
  isSelectable,
  excludedIds,
  onToggle,
}: CohortCoderListProps) {
  if (coders.isPending) return <Skeleton className="mt-3 h-14 w-full" />;

  if (coders.isError) {
    return (
      <ErrorState
        className="mt-3"
        title="No fue posible cargar los CODER"
        onRetry={() => void coders.refetch()}
      />
    );
  }

  if (coders.data.length === 0) {
    return <EmptyState className="mt-3" title="Esta cohorte no tiene usuarios con rol CODER" />;
  }

  return (
    <>
      <p className="mt-3 text-xs text-fg-muted">
        {isSelectable
          ? 'Marca a quienes quieras excluir de la graduación.'
          : 'Usuarios que conservaron el rol CODER.'}
      </p>
      <ul className="mt-1 max-h-96 divide-y divide-subtle overflow-y-auto">
        {coders.data.map((coder) => {
          const details = (
            <>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold break-words text-fg">
                  {coder.fullName}
                </span>
                <span className="block text-xs break-all text-fg-muted">{coder.email}</span>
              </span>
              <UserStatusBadge status={coder.status} />
            </>
          );

          return (
            <li key={coder.id}>
              {isSelectable ? (
                <label className="flex cursor-pointer items-center gap-3 py-3">
                  <input
                    type="checkbox"
                    className="h-4 w-4 shrink-0 cursor-pointer accent-riwi-primary"
                    checked={excludedIds.includes(coder.id)}
                    onChange={() => onToggle(coder.id)}
                  />
                  {details}
                </label>
              ) : (
                <div className="flex items-center gap-3 py-3">{details}</div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
