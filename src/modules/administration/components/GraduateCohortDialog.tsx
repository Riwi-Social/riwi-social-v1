import { useState } from 'react';
import { Button, Input, Skeleton } from '@/components/ui';
import { useCohortCoders, useGraduateCohort } from '../hooks/useLifecycle';
import type { Cohort } from '../types/lifecycle.types';
import { mapLifecycleError } from '../utils/lifecycle-errors';
import { splitCoders } from '../utils/split-coders';
import { ConfirmDialog } from './ConfirmDialog';

interface GraduateCohortDialogProps {
  /** The dialog is open while a cohort is provided. */
  cohort: Cohort | null;
  /** CODERs that keep their role; omit for a full graduation. */
  excludeUserIds?: string[];
  onClose: () => void;
}

export function GraduateCohortDialog({ cohort, ...props }: GraduateCohortDialogProps) {
  // Remounting per cohort discards the typed name and the previous attempt.
  return cohort ? <GraduateCohortContent key={cohort.id} cohort={cohort} {...props} /> : null;
}

function GraduateCohortContent({
  cohort,
  excludeUserIds = [],
  onClose,
}: GraduateCohortDialogProps & { cohort: Cohort }) {
  const [typedName, setTypedName] = useState('');
  const coders = useCohortCoders(cohort.id);
  const graduate = useGraduateCohort();

  const { included, excluded } = splitCoders(coders.data ?? [], excludeUserIds);
  const inactiveCount = included.filter((coder) => coder.status === 'INACTIVE').length;
  // The admin must see who is affected before confirming.
  const canConfirm = typedName === cohort.name && coders.isSuccess;

  return (
    <ConfirmDialog
      isOpen
      title="Graduar cohorte"
      confirmLabel="Graduar cohorte"
      isPending={graduate.isPending}
      isConfirmDisabled={!canConfirm}
      onConfirm={() => {
        if (canConfirm) {
          graduate.mutate({ cohortId: cohort.id, excludeUserIds }, { onSuccess: onClose });
        }
      }}
      onClose={onClose}
    >
      <p className="break-words">
        La cohorte <strong className="text-fg">{cohort.name}</strong> quedará finalizada y los CODER
        incluidos pasarán a rol GRADUATE. No se puede repetir ni deshacer.
      </p>

      {coders.isPending ? <Skeleton className="h-10 w-full" /> : null}

      {coders.isError ? (
        <div role="alert" className="space-y-2 text-status-danger">
          <p>No fue posible consultar los CODER de la cohorte.</p>
          <Button
            variant="outline"
            size="sm"
            className="cursor-pointer"
            onClick={() => void coders.refetch()}
          >
            Reintentar
          </Button>
        </div>
      ) : null}

      {coders.isSuccess ? (
        <p className="font-semibold text-fg">
          CODER a graduar: {included.length}
          {inactiveCount > 0 ? ` (${inactiveCount} inactivos)` : ''}. Excluidos: {excluded.length}.
        </p>
      ) : null}

      <Input
        label="Escribe el nombre exacto de la cohorte"
        hint={cohort.name}
        autoComplete="off"
        value={typedName}
        disabled={graduate.isPending}
        onChange={(event) => setTypedName(event.target.value)}
      />

      {graduate.error ? (
        <p role="alert" className="rounded-xl bg-status-danger-soft px-3.5 py-3 text-status-danger">
          {mapLifecycleError(graduate.error, 'graduate')}
        </p>
      ) : null}
    </ConfirmDialog>
  );
}
