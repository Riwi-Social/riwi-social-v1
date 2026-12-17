import { Input, Modal } from '@/components/ui';
import { useValidatedForm } from '../../hooks/useValidatedForm';
import type { Cohort, CohortDatesFormValues } from '../../types/academic.types';
import {
  COHORT_PHASE_LABELS,
  COHORT_STATUS_LABELS,
  toDateInputValue,
} from '../../utils/academic-format';
import { validateCohortDates } from '../../utils/academic-validation';
import { FormActions } from './FormActions';

interface CohortEditDatesModalProps {
  /** Cohort being edited; the modal is closed while `null`. */
  cohort: Cohort | null;
  onClose: () => void;
  /** Receives the cohort id and validated dates. The parent persists it. */
  onSubmit: (cohortId: string, values: CohortDatesFormValues) => void;
  /** Request in flight: disables the form actions. */
  isSubmitting?: boolean;
}

/**
 * "Editar cohorte": the only editable data are the dates (`PATCH /cohorts/:id`),
 * including cohorts already in progress.
 */
export function CohortEditDatesModal({ cohort, onClose, onSubmit, isSubmitting = false }: CohortEditDatesModalProps) {
  return (
    <Modal open={cohort !== null} onClose={onClose} title="Editar cohorte">
      {cohort ? (
        <EditDatesForm
          key={cohort.id}
          cohort={cohort}
          onCancel={onClose}
          onSubmit={(values) => onSubmit(cohort.id, values)}
          isSubmitting={isSubmitting}
        />
      ) : null}
    </Modal>
  );
}

function EditDatesForm({
  cohort,
  onCancel,
  onSubmit,
  isSubmitting,
}: {
  cohort: Cohort;
  onCancel: () => void;
  onSubmit: (values: CohortDatesFormValues) => void;
  isSubmitting: boolean;
}) {
  const { values, errors, setField, handleSubmit } = useValidatedForm<CohortDatesFormValues>(
    {
      startDate: toDateInputValue(cohort.startDate),
      endDate: toDateInputValue(cohort.endDate),
    },
    validateCohortDates,
  );

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <p className="mb-4 text-sm text-fg-secondary">
        <span className="font-semibold text-fg">{cohort.name}</span> ·{' '}
        {COHORT_PHASE_LABELS[cohort.currentPhase]} · {COHORT_STATUS_LABELS[cohort.status]}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          type="date"
          label="Fecha de inicio"
          value={values.startDate}
          onChange={(e) => setField('startDate', e.target.value)}
          error={errors.startDate}
        />
        <Input
          type="date"
          label="Fecha de finalización"
          value={values.endDate}
          onChange={(e) => setField('endDate', e.target.value)}
          error={errors.endDate}
        />
      </div>
      <FormActions submitLabel="Guardar cambios" onCancel={onCancel} isSubmitting={isSubmitting} />
    </form>
  );
}
