import { Button } from '@/components/ui';

interface FormActionsProps {
  submitLabel: string;
  onCancel: () => void;
}

/** "Cancelar" + primary submit, right-aligned as in the mockups. */
export function FormActions({ submitLabel, onCancel }: FormActionsProps) {
  return (
    <div className="mt-6 flex justify-end gap-3">
      <Button variant="outline" onClick={onCancel}>
        Cancelar
      </Button>
      <Button type="submit">{submitLabel}</Button>
    </div>
  );
}
