import { Badge, Card } from '@/components/ui';
import type { AcademicGroupView, TlAssignmentView } from '../../types/academic.types';
import { formatTeamSize, GROUP_TYPE_LABELS } from '../../utils/academic-format';
import { ActionLink } from './ActionLink';
import { TlAssignmentList } from './TlAssignmentList';

interface AcademicGroupCardProps {
  group: AcademicGroupView;
  cohortName: string;
  assignments: readonly TlAssignmentView[];
  /** `true` for ADMIN: shows "Gestionar Team Leaders". TL gets a read-only card. */
  canManage: boolean;
  onViewGroup: (group: AcademicGroupView) => void;
  onManageTls: (group: AcademicGroupView) => void;
}

/**
 * Clan/route card. The member count shown in the mockup is intentionally omitted:
 * the contract exposes no such data.
 */
export function AcademicGroupCard({
  group,
  cohortName,
  assignments,
  canManage,
  onViewGroup,
  onManageTls,
}: AcademicGroupCardProps) {
  return (
    <Card padding="lg" className="flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 text-base font-bold text-fg">{group.name}</h3>
        <Badge variant={group.type === 'CLAN' ? 'primary' : 'default'}>
          {GROUP_TYPE_LABELS[group.type]}
        </Badge>
      </div>
      <p className="mt-0.5 text-sm text-fg-muted">{cohortName}</p>

      {/* Specialty (group label) is visually distinct from the TL area badge. */}
      <div className="mt-3">
        <span
          title="Especialidad"
          className="inline-flex items-center rounded-full border border-subtle bg-surface px-2.5 py-0.5 text-xs font-semibold text-fg-secondary"
        >
          <span className="sr-only">Especialidad: </span>
          {group.specialty}
        </span>
      </div>

      <dl className="mt-4 border-t border-subtle pt-4">
        <dt className="text-xs text-fg-muted">Equipo mín. / máx.</dt>
        <dd className="mt-0.5 text-sm font-bold text-fg">
          {formatTeamSize(group.minTeamSize, group.maxTeamSize)}
        </dd>
      </dl>

      <div className="mt-4 flex-1 border-t border-subtle pt-4">
        <h4 className="mb-2 text-sm font-semibold text-fg">Team Leaders</h4>
        <TlAssignmentList assignments={assignments} />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <ActionLink onClick={() => onViewGroup(group)} aria-label={`Ver grupo ${group.name}`}>
          Ver grupo
        </ActionLink>
        {canManage ? (
          <ActionLink
            onClick={() => onManageTls(group)}
            aria-label={`Gestionar Team Leaders de ${group.name}`}
          >
            Gestionar Team Leaders
          </ActionLink>
        ) : null}
      </div>
    </Card>
  );
}
