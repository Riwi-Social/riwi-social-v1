import { useEffect, useId, useRef, useState } from 'react';
import { useIsMutating } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { Button } from '@/components/ui';
import { USERS_MUTATION_KEYS } from '../hooks/useUserProvisioning';
import { BulkUploadPanel } from './BulkUploadPanel';
import { CreateUserForm } from './CreateUserForm';

type ProvisionMode = 'bulk' | 'individual';

const MODES: { value: ProvisionMode; label: string }[] = [
  { value: 'bulk', label: 'Carga masiva CSV' },
  { value: 'individual', label: 'Registro individual' },
];

interface ProvisionUsersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Native <dialog> modal hosting both user provisioning alternatives (HU-08).
 */
export function ProvisionUsersModal({ isOpen, onClose }: ProvisionUsersModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [mode, setMode] = useState<ProvisionMode>('bulk');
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
      onClose={onClose}
      onCancel={(event) => {
        if (isSaving) event.preventDefault();
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-subtle bg-surface p-5 text-fg shadow-lg backdrop:bg-black/60"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id={titleId} className="text-lg font-bold text-fg">
          Aprovisionar usuarios
        </h2>
        <Button
          variant="ghost"
          size="sm"
          className="cursor-pointer"
          onClick={onClose}
          disabled={isSaving}
          aria-label="Cerrar"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      <div
        role="group"
        aria-label="Tipo de aprovisionamiento"
        className="mt-4 grid gap-2 sm:grid-cols-2"
      >
        {MODES.map(({ value, label }) => (
          <Button
            key={value}
            variant={mode === value ? 'secondary' : 'outline'}
            className="cursor-pointer"
            aria-pressed={mode === value}
            onClick={() => setMode(value)}
            disabled={isSaving}
          >
            {label}
          </Button>
        ))}
      </div>

      {/* Unmounting on close discards the previous attempt. */}
      {!isOpen ? null : mode === 'bulk' ? (
        <BulkUploadPanel />
      ) : (
        <CreateUserForm onBack={() => setMode('bulk')} />
      )}
    </dialog>
  );
}
