import { Input, Modal, Select, type SelectOption } from '@/components/ui';
import { useValidatedForm } from '../../hooks/useValidatedForm';
import type {
  AcademicGroupView,
  AssignTlFormValues,
  Cohort,
  TlAssignmentView,
  TlCandidate,
} from '../../types/academic.types';
import { formatTlArea } from '../../utils/academic-format';
import { validateAssignTlForm } from '../../utils/academic-validation';
import { FormActions } from './FormActions';

interface AssignTlModalProps {
  open: boolean;
  groups: readonly AcademicGroupView[];
  cohorts: readonly Cohort[];
  tlCandidates: readonly TlCandidate[];
  /** Existing assignments, used for the local duplicate warning (group + TL). */
  assignments: readonly TlAssignmentView[];
  /** Group preselected when opened from a group. */
  defaultGroupId?: string;
  onClose: () => void;
  /** Receives validated values. The parent persists them through the service layer. */
  onSubmit: (values: AssignTlFormValues) => void;
  /** Request in flight: disables the form actions. */
  isSubmitting?: boolean;
}

/**
 * "Asignar Team Leader" (`POST /academic-groups/:id/tls`). Only group and TL are chosen:
 * the specialty is read-only and comes from the TL profile (`tlArea`); it is never edited here.
 */
export function AssignTlModal({
  open,
  groups,
  cohorts,
  tlCandidates,
  assignments,
  defaultGroupId = '',
  onClose,
  onSubmit,
  isSubmitting = false,
}: AssignTlModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Asignar Team Leader">
      <AssignTlForm
        groups={groups}
        cohorts={cohorts}
        tlCandidates={tlCandidates}
        assignments={assignments}
        defaultGroupId={defaultGroupId}
        onCancel={onClose}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
      />
    </Modal>
  );
}

function AssignTlForm({
  groups,
  cohorts,
  tlCandidates,
  assignments,
  defaultGroupId,
  onCancel,
  onSubmit,
  isSubmitting = false,
}: Omit<AssignTlModalProps, 'open' | 'onClose'> & {
  defaultGroupId: string;
  onCancel: () => void;
}) {
  const { values, errors, setField, handleSubmit } = useValidatedForm<AssignTlFormValues>(
    { groupId: defaultGroupId, tlId: '' },
    (formValues) => validateAssignTlForm(formValues, assignments),
  );

  const cohortNameById = new Map(cohorts.map((cohort) => [cohort.id, cohort.name]));

  const groupOptions: SelectOption[] = groups.map((group) => ({
    value: group.id,
    label: `${group.name} · ${cohortNameById.get(group.cohortId) ?? 'Sin cohorte'}`,
  }));

  const tlOptions: SelectOption[] = tlCandidates.map((tl) => ({
    value: tl.id,
    label: tl.fullName,
  }));

  const selectedTl = tlCandidates.find((tl) => tl.id === values.tlId);

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-4">
        <Select
          label="Grupo"
          placeholder="Selecciona un grupo"
          options={groupOptions}
          value={values.groupId}
          onChange={(e) => setField('groupId', e.target.value)}
          error={errors.groupId}
        />
        <Select
          label="Team Leader"
          placeholder="Selecciona un Team Leader"
          options={tlOptions}
          value={values.tlId}
          onChange={(e) => setField('tlId', e.target.value)}
          error={errors.tlId}
        />
        <Input
          label="Especialidad"
          readOnly
          tabIndex={-1}
          value={selectedTl ? formatTlArea(selectedTl.tlArea) : ''}
          placeholder="Se muestra al elegir un Team Leader"
          hint="Definida en el perfil del Team Leader; no se puede cambiar aquí."
        />
      </div>
      <FormActions submitLabel="Asignar" onCancel={onCancel} isSubmitting={isSubmitting} />
    </form>
  );
}
