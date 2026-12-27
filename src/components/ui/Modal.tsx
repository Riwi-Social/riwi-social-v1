import { useEffect, useRef, type ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  children: ReactNode;
  className?: string;
}

/**
 * Accessible centered modal built on the native <dialog> element (focus trap, Escape, top layer).
 * It stays mounted while closed, so the state of its children survives being hidden.
 */
export function Modal({ open, onClose, labelledBy, children, className = '' }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        // Only reached with `open` still true when the browser closes the dialog on its own.
        if (open && !event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      className={`riwi-modal m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl bg-surface p-0 text-fg shadow-2xl dark:border dark:border-subtle ${className}`}
    >
      {/* Covers the whole dialog box so only backdrop clicks target the <dialog> itself. */}
      <div className="p-5 sm:p-7">{children}</div>
    </dialog>
  );
}
