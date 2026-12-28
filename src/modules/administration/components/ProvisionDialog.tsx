import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useIsMutating } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { Button } from '@/components/ui';
import { USERS_MUTATION_KEYS } from '../hooks/useUserProvisioning';

interface ProvisionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /** Desktop max width utility. */
  widthClassName: string;
  children: ReactNode;
}

/** Native <dialog> shell shared by the user provisioning modals (HU-08). */
export function ProvisionDialog({
  isOpen,
  onClose,
  title,
  description,
  widthClassName,
  children,
}: ProvisionDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  // Closing mid-request would discard the server's answer.
  const isSaving = useIsMutating({ mutationKey: USERS_MUTATION_KEYS.all }) > 0;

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
      aria-describedby={description ? descriptionId : undefined}
      onClose={onClose}
      onCancel={(event) => {
        if (isSaving) event.preventDefault();
      }}
      // A file dropped outside the dropzone would otherwise replace the page.
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => event.preventDefault()}
      className={`m-auto max-h-[90dvh] w-[calc(100%-1rem)] overflow-y-auto rounded-3xl border border-subtle bg-surface p-4 text-fg shadow-xl backdrop:bg-black/60 backdrop:backdrop-blur-sm sm:w-[calc(100%-3rem)] sm:p-6 ${widthClassName}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={titleId} className="text-lg font-bold text-fg sm:text-xl">
            {title}
          </h2>
          {description ? (
            <p id={descriptionId} className="mt-1 text-sm text-fg-secondary">
              {description}
            </p>
          ) : null}
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="shrink-0 cursor-pointer"
          onClick={onClose}
          disabled={isSaving}
          aria-label="Cerrar"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      {/* Unmounting on close discards the previous attempt. */}
      {isOpen ? children : null}
    </dialog>
  );
}
