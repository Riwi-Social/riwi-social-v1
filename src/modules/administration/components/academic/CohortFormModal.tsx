import { Input, Modal } from '@/components/ui';
import { useValidatedForm } from '../../hooks/useValidatedForm';
import type { CohortFormValues } from '../../types/academic.types';
import { validateCohortForm } from '../../utils/academic-validation';
import { FormActions } from './FormActions';

const INITIAL_VALUES: CohortFormValues = { name: '', startDate: '', endDate: '' };

interface CohortFormModalProps {
  open: boolean;
  onClose: () => void;
  /** Receives validated form values. The parent persists it through the service layer. */
  onSubmit: (values: CohortFormValues) => void;
  /** Request in flight: disables the form actions. */
  isSubmitting?: boolean;
}

/**
 * "Crear cohorte". Only name and dates: the contract of `POST /cohorts` does not
 * confirm that phase or status can be sent on creation.
 */
export function CohortFormModal({ open, onClose, onSubmit, isSubmitting = false }: CohortFormModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Crear cohorte">
      <CohortForm onCancel={onClose} onSubmit={onSubmit} isSubmitting={isSubmitting} />
    </Modal>
  );
}

function CohortForm({
  onCancel,
  onSubmit,
  isSubmitting,
}: {
  onCancel: () => void;
  onSubmit: (values: CohortFormValues) => void;
  isSubmitting: boolean;
}) {
  const { values, errors, setField, handleSubmit } = useValidatedForm(
    INITIAL_VALUES,
    validateCohortForm,
  );

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-4">
        <Input
          autoFocus
          label="Nombre"
          placeholder="Ej. Cohorte 11"
          value={values.name}
          onChange={(e) => setField('name', e.target.value)}
          error={errors.name}
        />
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
      </div>
      <FormActions submitLabel="Crear cohorte" onCancel={onCancel} isSubmitting={isSubmitting} />
    </form>
  );
}
