import { ArrowRight } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import type { AcademicGroupView, Cohort } from '../../types/academic.types';
import {
  COHORT_PHASE_LABELS,
  COHORT_STATUS_LABELS,
  formatDateRange,
} from '../../utils/academic-format';
import { ActionLink } from './ActionLink';

interface CohortDetailsModalProps {
  /** Cohort to show; the modal is closed while `null`. */
  cohort: Cohort | null;
  /** Groups belonging to the cohort. */
  groups: readonly AcademicGroupView[];
  /** `true` for ADMIN: shows "Editar fechas" and "Crear grupo". */
  canManage: boolean;
  onClose: () => void;
  onViewGroup: (group: AcademicGroupView) => void;
  onEditDates: (cohort: Cohort) => void;
  onCreateGroup: (cohort: Cohort) => void;
}

/** "Detalles de cohorte": built from list data (the contract has no detail endpoint). */
export function CohortDetailsModal({
  cohort,
  groups,
  canManage,
  onClose,
  onViewGroup,
  onEditDates,
  onCreateGroup,
}: CohortDetailsModalProps) {
  return (
    <Modal open={cohort !== null} onClose={onClose} title="Detalles de cohorte">
      {cohort ? (
        <div>
          <h3 className="text-lg font-bold text-fg">{cohort.name}</h3>
          <p className="mt-1 text-sm text-fg-muted">
            {COHORT_PHASE_LABELS[cohort.currentPhase]} · {COHORT_STATUS_LABELS[cohort.status]}
          </p>
          <p className="mt-1 text-sm text-fg-secondary">
            {formatDateRange(cohort.startDate, cohort.endDate)}
          </p>

          <h4 className="mt-5 text-sm font-semibold text-fg">Grupos asociados</h4>
          {groups.length === 0 ? (
            <p className="mt-2 text-sm text-fg-muted">Esta cohorte aún no tiene grupos asociados.</p>
          ) : (
            <ul className="mt-2 space-y-2.5">
              {groups.map((group) => (
                <li key={group.id}>
                  <ActionLink
                    onClick={() => onViewGroup(group)}
                    rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  >
                    {group.name}
                  </ActionLink>
                </li>
              ))}
            </ul>
          )}

          {canManage ? (
            <div className="mt-6 flex flex-wrap gap-3">
              <Button variant="outline" onClick={() => onEditDates(cohort)}>
                Editar fechas
              </Button>
              <Button onClick={() => onCreateGroup(cohort)}>Crear grupo</Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </Modal>
  );
}
