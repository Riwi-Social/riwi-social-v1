import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

type ModalSize = 'sm' | 'md' | 'lg';

interface ModalProps {
  /** Controlled visibility. The parent owns the open/close state. */
  open: boolean;
  /** Called on the close button, on Escape and (optionally) on backdrop click. */
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  /** Optional footer area, typically action buttons. */
  footer?: ReactNode;
  size?: ModalSize;
  /** Close when clicking outside the panel. Off by default to avoid losing form data. */
  closeOnBackdropClick?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-md',
  md: 'max-w-[34rem]',
  lg: 'max-w-2xl',
};

/**
 * Accessible modal dialog built on the native `<dialog>` element (same approach as the
 * mobile drawer), so the browser provides the focus trap, makes the page behind inert
 * and handles Escape. Visibility is controlled by the parent through `open`/`onClose`.
 *
 * Children are mounted only while open, so forms inside start fresh on every opening.
 * Add `autoFocus` to the first field to override the default focus (the close button).
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  closeOnBackdropClick = false,
  className = '',
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  // Sync the controlled `open` prop with the native dialog.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Prevent the page behind from scrolling while the modal is open.
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        // Escape: let the parent decide, so `open` stays the single source of truth.
        event.preventDefault();
        onClose();
      }}
      onClose={() => {
        // Native close not initiated by the parent (e.g. a `method="dialog"` form).
        if (open) onClose();
      }}
      onClick={(event) => {
        if (closeOnBackdropClick && event.target === dialogRef.current) onClose();
      }}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none items-center justify-center border-0 bg-transparent p-4 backdrop:bg-black/55 backdrop:backdrop-blur-sm open:flex"
    >
      {open ? (
        <div
          className={`flex max-h-[calc(100dvh-2rem)] w-full flex-col rounded-2xl border border-subtle bg-elevated text-fg shadow-xl ${SIZE_CLASSES[size]} ${className}`}
        >
          <header className="flex items-start justify-between gap-4 px-6 pt-6">
            <div className="min-w-0">
              <h2 id={titleId} className="text-xl font-bold text-fg">
                {title}
              </h2>
              {description ? (
                <p id={descriptionId} className="mt-1 text-sm text-fg-muted">
                  {description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="-mt-1 -mr-2 shrink-0 rounded-xl p-2 text-fg-muted transition hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>

          {footer ? <footer className="px-6 pb-6">{footer}</footer> : null}
        </div>
      ) : null}
    </dialog>
  );
}
