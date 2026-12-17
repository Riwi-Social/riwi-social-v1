import { Modal, Select, type SelectOption } from '@/components/ui';
import { useValidatedForm } from '../../hooks/useValidatedForm';
import type {
  AcademicGroupView,
  AssignTlFormValues,
  Cohort,
  TlAssignmentView,
  TlCandidate,
} from '../../types/academic.types';
import { TL_AREA_LABELS, TL_AREAS } from '../../utils/academic-format';
import { validateAssignTlForm } from '../../utils/academic-validation';
import { FormActions } from './FormActions';

const AREA_OPTIONS: SelectOption[] = TL_AREAS.map((area) => ({
  value: area,
  label: TL_AREA_LABELS[area],
}));

interface AssignTlModalProps {
  open: boolean;
  groups: readonly AcademicGroupView[];
  cohorts: readonly Cohort[];
  tlCandidates: readonly TlCandidate[];
  /** Existing assignments, only used for a local duplicate warning. */
  assignments: readonly TlAssignmentView[];
  /** Group preselected when opened from a group. */
  defaultGroupId?: string;
  onClose: () => void;
  /** Receives validated values. The parent decides what to do (no persistence here). */
  onSubmit: (values: AssignTlFormValues) => void;
}

/**
 * "Asignar Team Leader" (`POST /academic-groups/:id/tls`). The "Área" is the TL area
 * (`DEV` | `HSE` | `ENGLISH`), not the group specialty.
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
}: Omit<AssignTlModalProps, 'open' | 'onClose'> & {
  defaultGroupId: string;
  onCancel: () => void;
}) {
  const { values, errors, setField, handleSubmit } = useValidatedForm<AssignTlFormValues>(
    { groupId: defaultGroupId, tlId: '', area: '' },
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
        <Select
          label="Área"
          placeholder="Selecciona un área"
          options={AREA_OPTIONS}
          value={values.area}
          onChange={(e) => setField('area', e.target.value as AssignTlFormValues['area'])}
          error={errors.area}
        />
      </div>
      <FormActions submitLabel="Asignar" onCancel={onCancel} />
    </form>
  );
}
