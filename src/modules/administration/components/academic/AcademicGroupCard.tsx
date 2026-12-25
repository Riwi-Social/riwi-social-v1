import { Badge, Card } from '@/components/ui';
import type { AcademicGroupView } from '../../types/academic.types';
import { GROUP_TYPE_LABELS } from '../../utils/academic-format';
import { ActionLink } from './ActionLink';

interface AcademicGroupCardProps {
  group: AcademicGroupView;
  cohortName: string;
  onViewGroup: (group: AcademicGroupView) => void;
}

/**
 * Clan/route card. A group is a whole classroom: it shows how many coders it holds and how
 * many Team Leaders are assigned (two different relations).
 */
export function AcademicGroupCard({
  group,
  cohortName,
  onViewGroup,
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

      {/* Specialty (group label) is visually distinct from the TL specialty badge. */}
      {group.specialty ? (
        <div className="mt-3">
          <span
            title="Especialidad"
            className="inline-flex items-center rounded-full bg-riwi-soft px-2.5 py-0.5 text-xs font-semibold text-riwi-primary"
          >
            <span className="sr-only">Especialidad: </span>
            {group.specialty}
          </span>
        </div>
      ) : null}

      <dl className="mt-4 flex gap-8 border-t border-subtle pt-4">
        <div>
          <dt className="text-xs text-fg-muted">Coders</dt>
          <dd className="mt-0.5 text-sm font-bold text-fg">{group.coderCount}</dd>
        </div>
        <div>
          <dt className="text-xs text-fg-muted">Team Leaders asignados</dt>
          <dd className="mt-0.5 text-sm font-bold text-fg">{group.tlCount}</dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-subtle pt-4">
        <ActionLink className='cursor-pointer' onClick={() => onViewGroup(group)} aria-label={`Ver grupo ${group.name}`}>
          Ver grupo
        </ActionLink>
      </div>
    </Card>
  );
}
