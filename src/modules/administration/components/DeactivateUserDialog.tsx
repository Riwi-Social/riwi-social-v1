import { useAuthStore } from '@/store/auth.store';
import { useDeactivateUser } from '../hooks/useLifecycle';
import type { LifecycleUser } from '../types/lifecycle.types';
import { isOwnAccount } from '../utils/is-own-account';
import { mapLifecycleError } from '../utils/lifecycle-errors';
import { ConfirmDialog } from './ConfirmDialog';

interface DeactivateUserDialogProps {
  /** The dialog is open while a user is provided. */
  user: LifecycleUser | null;
  onClose: () => void;
}

export function DeactivateUserDialog({ user, onClose }: DeactivateUserDialogProps) {
  // Remounting per user discards the previous attempt.
  return user ? <DeactivateUserContent key={user.id} user={user} onClose={onClose} /> : null;
}

function DeactivateUserContent({ user, onClose }: { user: LifecycleUser; onClose: () => void }) {
  const currentUser = useAuthStore((s) => s.user);
  const deactivate = useDeactivateUser();
  const isSelf = isOwnAccount(user, currentUser);

  return (
    <ConfirmDialog
      isOpen
      title="Desactivar usuario"
      confirmLabel="Desactivar"
      isPending={deactivate.isPending}
      isConfirmDisabled={isSelf}
      onConfirm={() => {
        if (!isSelf) deactivate.mutate(user.id, { onSuccess: onClose });
      }}
      onClose={onClose}
    >
      <p className="break-words">
        Vas a desactivar a <strong className="text-fg">{user.fullName}</strong> ({user.email}).
      </p>

      {isSelf ? (
        <p role="alert" className="font-semibold text-status-danger">
          No puedes desactivar tu propia cuenta.
        </p>
      ) : (
        <ul className="list-disc space-y-1 pl-5">
          <li>Perderá el acceso a la plataforma.</li>
          <li>Se liberarán sus cupos en proyectos activos.</li>
          <li>Esta operación es irreversible.</li>
        </ul>
      )}

      {deactivate.error ? (
        <p role="alert" className="rounded-xl bg-status-danger-soft px-3.5 py-3 text-status-danger">
          {mapLifecycleError(deactivate.error, 'deactivate')}
        </p>
      ) : null}
    </ConfirmDialog>
  );
}
