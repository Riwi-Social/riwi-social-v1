import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Button } from '@/components/ui';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  confirmLabel: string;
  isPending: boolean;
  isConfirmDisabled?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  children: ReactNode;
}

/** Native <dialog> confirmation for destructive administrative actions. */
export function ConfirmDialog({
  isOpen,
  title,
  confirmLabel,
  isPending,
  isConfirmDisabled = false,
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        if (isPending) event.preventDefault();
      }}
      onClose={() => {
        // Browsers may force the close on a second Escape; keep the pending request visible.
        if (isPending) dialogRef.current?.showModal();
        else onClose();
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-subtle bg-surface p-5 text-fg shadow-xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <h2 id={titleId} className="text-lg font-bold text-fg">
        {title}
      </h2>

      <div className="mt-3 space-y-3 text-sm text-fg-secondary">{children}</div>

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          variant="outline"
          className="cursor-pointer"
          onClick={onClose}
          disabled={isPending}
          autoFocus
        >
          Cancelar
        </Button>
        <Button
          variant="danger"
          className="cursor-pointer"
          onClick={onConfirm}
          isLoading={isPending}
          disabled={isConfirmDisabled}
        >
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
