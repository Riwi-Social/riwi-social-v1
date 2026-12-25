import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui';
import type { BulkUploadResponse } from '../types/users.types';
import { UsersTable } from './UsersTable';

interface BulkUploadResultProps {
  result: BulkUploadResponse;
  onBack: () => void;
}

/** Confirmation built exclusively from the POST /users/bulk-upload response. */
export function BulkUploadResult({ result, onBack }: BulkUploadResultProps) {
  return (
    <div className="mt-5 space-y-4">
      <div
        role="status"
        className="flex items-center gap-2 rounded-xl bg-status-success-soft px-3.5 py-3 text-sm font-semibold text-status-success"
      >
        <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span>Usuarios creados: {result.createdCount}</span>
      </div>

      <UsersTable
        caption="Usuarios creados"
        headers={['Nombre', 'Correo', 'Rol', 'Área TL', 'Estado', 'Grupo académico', 'ID']}
        rows={result.users.map((user) => ({
          key: user.id,
          cells: [
            user.fullName,
            user.email,
            user.role,
            user.tlArea ?? '—',
            user.status === 'ACTIVE' ? 'Activo' : 'Inactivo',
            user.academicGroupId ?? 'Sin asignar',
            user.id,
          ],
        }))}
      />

      <p className="text-xs text-fg-muted">
        La contraseña inicial de cada usuario es su número de documento.
      </p>

      <Button className="w-full cursor-pointer sm:w-auto" onClick={onBack} autoFocus>
        Importar otro archivo
      </Button>
    </div>
  );
}
