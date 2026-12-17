import { Input, Modal, Select, type SelectOption } from '@/components/ui';
import { useValidatedForm } from '../../hooks/useValidatedForm';
import type { AcademicGroupFormValues, Cohort } from '../../types/academic.types';
import { GROUP_TYPE_LABELS, GROUP_TYPES } from '../../utils/academic-format';
import { validateAcademicGroupForm } from '../../utils/academic-validation';
import { FormActions } from './FormActions';

const TYPE_OPTIONS: SelectOption[] = GROUP_TYPES.map((type) => ({
  value: type,
  label: GROUP_TYPE_LABELS[type],
}));

interface AcademicGroupFormModalProps {
  open: boolean;
  cohorts: readonly Cohort[];
  /** Cohort preselected when the modal is opened from a cohort's details. */
  defaultCohortId?: string;
  onClose: () => void;
  /** Receives validated form values. The parent persists it through the service layer. */
  onSubmit: (values: AcademicGroupFormValues) => void;
  /** Request in flight: disables the form actions. */
  isSubmitting?: boolean;
}

/**
 * "Crear grupo". `specialty` is a text field that the contract of `POST /academic-groups`
 * does not define: the page sends it only to the mock server, never as part of the contract payload.
 */
export function AcademicGroupFormModal({
  open,
  cohorts,
  defaultCohortId = '',
  onClose,
  onSubmit,
  isSubmitting = false,
}: AcademicGroupFormModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Crear grupo">
      <AcademicGroupForm
        cohorts={cohorts}
        defaultCohortId={defaultCohortId}
        onCancel={onClose}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
      />
    </Modal>
  );
}

function AcademicGroupForm({
  cohorts,
  defaultCohortId,
  onCancel,
  onSubmit,
  isSubmitting,
}: {
  cohorts: readonly Cohort[];
  defaultCohortId: string;
  onCancel: () => void;
  onSubmit: (values: AcademicGroupFormValues) => void;
  isSubmitting: boolean;
}) {
  const { values, errors, setField, handleSubmit } = useValidatedForm<AcademicGroupFormValues>(
    {
      name: '',
      cohortId: defaultCohortId,
      type: 'CLAN',
      specialty: '',
      minTeamSize: '5',
      maxTeamSize: '6',
    },
    validateAcademicGroupForm,
  );

  const cohortOptions: SelectOption[] = cohorts.map((cohort) => ({
    value: cohort.id,
    label: cohort.name,
  }));

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-4">
        <Input
          autoFocus
          label="Nombre"
          placeholder="Ej. Clan Hopper"
          value={values.name}
          onChange={(e) => setField('name', e.target.value)}
          error={errors.name}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Cohorte"
            placeholder="Selecciona una cohorte"
            options={cohortOptions}
            value={values.cohortId}
            onChange={(e) => setField('cohortId', e.target.value)}
            error={errors.cohortId}
          />
          <Select
            label="Tipo"
            options={TYPE_OPTIONS}
            value={values.type}
            onChange={(e) => setField('type', e.target.value as AcademicGroupFormValues['type'])}
          />
        </div>
        <Input
          label="Especialidad"
          placeholder="Ej. Desarrollo backend"
          value={values.specialty}
          onChange={(e) => setField('specialty', e.target.value)}
          error={errors.specialty}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            label="Tamaño mínimo del equipo"
            value={values.minTeamSize}
            onChange={(e) => setField('minTeamSize', e.target.value)}
            error={errors.minTeamSize}
          />
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            label="Tamaño máximo del equipo"
            value={values.maxTeamSize}
            onChange={(e) => setField('maxTeamSize', e.target.value)}
            error={errors.maxTeamSize}
          />
        </div>
      </div>
      <FormActions submitLabel="Crear grupo" onCancel={onCancel} isSubmitting={isSubmitting} />
    </form>
  );
}
