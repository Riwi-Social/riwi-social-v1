import { Badge } from '@/components/ui';
import type { TlAssignmentView } from '../../types/academic.types';
import { TL_AREA_LABELS } from '../../utils/academic-format';

interface TlAssignmentListProps {
  assignments: readonly TlAssignmentView[];
  /** Compact rows for cards; roomier rows for dialogs. */
  density?: 'compact' | 'comfortable';
  emptyMessage?: string;
}

/**
 * Rows of "Team Leader name + TL area". The badge is the TL area
 * (`DEV` | `HSE` | `ENGLISH`), never the group specialty.
 */
export function TlAssignmentList({
  assignments,
  density = 'compact',
  emptyMessage = 'Sin Team Leaders asignados.',
}: TlAssignmentListProps) {
  if (assignments.length === 0) {
    return <p className="text-sm text-fg-muted">{emptyMessage}</p>;
  }

  const rowPadding = density === 'compact' ? 'px-3 py-2' : 'px-4 py-2.5';

  return (
    <ul className="space-y-2">
      {assignments.map((item) => (
        <li
          key={`${item.groupId}-${item.tlId}-${item.area}`}
          className={`flex items-center justify-between gap-3 rounded-xl bg-muted text-sm text-fg ${rowPadding}`}
        >
          <span className="min-w-0 truncate">{item.tlFullName}</span>
          <Badge variant="primary" aria-label={`Área ${TL_AREA_LABELS[item.area]}`}>
            {TL_AREA_LABELS[item.area]}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
