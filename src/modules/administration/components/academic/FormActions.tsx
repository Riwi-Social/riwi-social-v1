import { Button } from '@/components/ui';

interface FormActionsProps {
  submitLabel: string;
  onCancel: () => void;
  /** Request in flight: disables both buttons and shows the loading state. */
  isSubmitting?: boolean;
}

/** "Cancelar" + primary submit, right-aligned as in the mockups. */
export function FormActions({ submitLabel, onCancel, isSubmitting = false }: FormActionsProps) {
  return (
    <div className="mt-6 flex justify-end gap-3">
      <Button variant="outline" onClick={onCancel} disabled={isSubmitting}>
        Cancelar
      </Button>
      <Button type="submit" isLoading={isSubmitting}>{submitLabel}</Button>
    </div>
  );
}
