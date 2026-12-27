import { useId } from 'react';
import { Button, Modal } from '@/components/ui';

interface ConfirmActionModalProps {
  open: boolean;
  actionLabel: string;
  description: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmActionModal({
  open,
  actionLabel,
  description,
  onCancel,
  onConfirm,
}: ConfirmActionModalProps) {
  const titleId = useId();

  return (
    <Modal open={open} onClose={onCancel} labelledBy={titleId} className="max-w-[34rem]">
      <h2 id={titleId} className="text-lg font-bold text-fg">
        Confirmar: {actionLabel}
      </h2>
      <p className="mt-2 text-sm text-fg-muted">{description}</p>
      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        <Button variant="outline" size="lg" onClick={onCancel}>
          Cancelar
        </Button>
        <Button size="lg" onClick={onConfirm}>
          Confirmar acción
        </Button>
      </div>
    </Modal>
  );
}
