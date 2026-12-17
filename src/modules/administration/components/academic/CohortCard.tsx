import { ArrowRight, CalendarDays, GraduationCap } from 'lucide-react';
import { Badge, Card } from '@/components/ui';
import type { Cohort } from '../../types/academic.types';
import {
  COHORT_STATUS_LABELS,
  formatDate,
  formatGroupCount,
  formatPhase,
} from '../../utils/academic-format';
import { ActionLink } from './ActionLink';

interface CohortCardProps {
  cohort: Cohort;
  groupCount: number;
  /** `true` for ADMIN: shows the date-editing action. TL gets a read-only card. */
  canManage: boolean;
  onViewDetails: (cohort: Cohort) => void;
  onEditDates: (cohort: Cohort) => void;
}

/** Cohort summary card: status, phase, group count and date range. */
export function CohortCard({
  cohort,
  groupCount,
  canManage,
  onViewDetails,
  onEditDates,
}: CohortCardProps) {
  const isActive = cohort.status === 'ACTIVE';

  return (
    <Card padding="lg" className="flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${
            isActive ? 'bg-riwi-soft text-riwi-primary' : 'bg-muted text-fg-muted'
          }`}
        >
          <GraduationCap className="h-5 w-5" aria-hidden="true" />
        </span>
        <Badge variant={isActive ? 'success' : 'default'}>{COHORT_STATUS_LABELS[cohort.status]}</Badge>
      </div>

      <h3 className="mt-4 text-lg font-bold text-fg">{cohort.name}</h3>
      <p className="mt-0.5 text-sm text-fg-muted">
        {formatPhase(cohort.currentPhase)} · {formatGroupCount(groupCount)}
      </p>

      <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-muted px-4 py-3">
        <div>
          <dt className="text-xs text-fg-muted">Inicio</dt>
          <dd className="mt-0.5 text-sm font-semibold text-fg">{formatDate(cohort.startDate)}</dd>
        </div>
        <div>
          <dt className="text-xs text-fg-muted">Finalización</dt>
          <dd className="mt-0.5 text-sm font-semibold text-fg">{formatDate(cohort.endDate)}</dd>
        </div>
      </dl>

      <div className="mt-5 flex items-center justify-between gap-3">
        <ActionLink
          onClick={() => onViewDetails(cohort)}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          aria-label={`Ver detalles de ${cohort.name}`}
        >
          Ver detalles
        </ActionLink>
        {canManage ? (
          <ActionLink
            onClick={() => onEditDates(cohort)}
            leftIcon={<CalendarDays className="h-4 w-4" aria-hidden="true" />}
            aria-label={`Editar fechas de ${cohort.name}`}
          >
            Editar fechas
          </ActionLink>
        ) : null}
      </div>
    </Card>
  );
}
