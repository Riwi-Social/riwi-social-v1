import { Avatar, Badge } from '@/components/ui';
import type { TlAssignmentView } from '../../types/academic.types';
import { formatTlArea } from '../../utils/academic-format';

interface TlAssignmentListProps {
  assignments: readonly TlAssignmentView[];
  emptyMessage?: string;
}

/**
 * Rows of "Team Leader + specialty". The badge is the specialty registered in the TL
 * profile (`DEV` | `HSE` | `ENGLISH`), never the group specialty and never chosen here.
 */
export function TlAssignmentList({
  assignments,
  emptyMessage = 'Aún no hay Team Leaders asignados a este grupo.',
}: TlAssignmentListProps) {
  if (assignments.length === 0) {
    return <p className="text-sm text-fg-muted">{emptyMessage}</p>;
  }

  return (
    <ul className="space-y-2">
      {assignments.map((item) => (
        <li
          key={`${item.groupId}-${item.tlId}`}
          className="flex items-center gap-3 rounded-xl bg-muted px-3 py-2.5 text-sm text-fg"
        >
          <Avatar name={item.tlFullName} size="md" />
          <span className="min-w-0 flex-1 truncate font-semibold">{item.tlFullName}</span>
          <Badge variant="primary" aria-label={`Especialidad ${formatTlArea(item.tlArea)}`}>
            {formatTlArea(item.tlArea)}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
