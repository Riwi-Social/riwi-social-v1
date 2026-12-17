import { Plus } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import type { AcademicGroupView, TlAssignmentView } from '../../types/academic.types';
import { formatTeamSizeRange, GROUP_TYPE_LABELS } from '../../utils/academic-format';
import { TlAssignmentList } from './TlAssignmentList';

interface GroupTlModalProps {
  /** Group to show; the modal is closed while `null`. */
  group: AcademicGroupView | null;
  cohortName: string;
  /** Assignments of this group only. */
  assignments: readonly TlAssignmentView[];
  /** Dialog title: "Ver grupo" or "Gestionar Team Leaders", depending on where it was opened. */
  title: string;
  /** `true` for ADMIN: shows "Agregar asignación". */
  canManage: boolean;
  onClose: () => void;
  onAddAssignment: (group: AcademicGroupView) => void;
}

/**
 * Unified "Ver grupo" / "Gestionar Team Leaders" dialog. The contract only allows adding
 * assignments (`POST /academic-groups/:id/tls`), so there are no remove or change actions.
 * The member count is omitted: the contract does not provide it.
 */
export function GroupTlModal({
  group,
  cohortName,
  assignments,
  title,
  canManage,
  onClose,
  onAddAssignment,
}: GroupTlModalProps) {
  return (
    <Modal open={group !== null} onClose={onClose} title={title}>
      {group ? (
        <div>
          <h3 className="text-lg font-bold text-fg">{group.name}</h3>
          <p className="mt-1 text-sm text-fg-muted">
            {GROUP_TYPE_LABELS[group.type]} · {group.specialty} · {cohortName}
          </p>
          <p className="mt-3 text-sm text-fg-secondary">
            {formatTeamSizeRange(group.minTeamSize, group.maxTeamSize)}
          </p>

          <h4 className="mt-5 mb-2 text-sm font-semibold text-fg">Asignaciones actuales</h4>
          <TlAssignmentList assignments={assignments} density="comfortable" />

          {canManage ? (
            <Button
              className="mt-4"
              onClick={() => onAddAssignment(group)}
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            >
              Agregar asignación
            </Button>
          ) : null}
        </div>
      ) : null}
    </Modal>
  );
}
