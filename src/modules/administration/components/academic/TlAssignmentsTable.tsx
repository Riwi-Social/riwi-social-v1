import { Badge, Card } from '@/components/ui';
import type { AcademicGroupView, TlAssignmentView } from '../../types/academic.types';
import { TL_AREA_LABELS } from '../../utils/academic-format';

interface TlAssignmentsTableProps {
  assignments: readonly TlAssignmentView[];
  groups: readonly AcademicGroupView[];
}

/**
 * Read-only overview of every Team Leader assignment (Team Leader / Área / Grupo).
 * Assignments pointing to an unknown group are skipped instead of rendering a blank cell.
 */
export function TlAssignmentsTable({ assignments, groups }: TlAssignmentsTableProps) {
  const groupNameById = new Map(groups.map((group) => [group.id, group.name]));

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <caption className="sr-only">Asignaciones de Team Leaders por grupo</caption>
          <thead>
            <tr className="border-b border-subtle bg-muted/60 text-xs font-semibold tracking-wide text-fg-muted uppercase">
              <th scope="col" className="px-5 py-3">
                Team Leader
              </th>
              <th scope="col" className="px-5 py-3">
                Área
              </th>
              <th scope="col" className="px-5 py-3">
                Grupo
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-subtle">
            {assignments.map((item) => {
              const groupName = groupNameById.get(item.groupId);
              if (groupName === undefined) return null;
              return (
                <tr key={`${item.groupId}-${item.tlId}-${item.area}`} className="text-fg">
                  <td className="px-5 py-3.5 font-semibold">{item.tlFullName}</td>
                  <td className="px-5 py-3.5">
                    <Badge variant="primary">{TL_AREA_LABELS[item.area]}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-fg-secondary">{groupName}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
