import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui';
import type { CreateUserResponse } from '../types/users.types';

interface CreatedUserSummaryProps {
  user: CreateUserResponse;
  onBack: () => void;
}

/** Confirmation built exclusively from the POST /users response. */
export function CreatedUserSummary({ user, onBack }: CreatedUserSummaryProps) {
  const details: [string, string][] = [
    ['Nombre completo', user.fullName],
    ['Correo electrónico', user.email],
    ['Rol', user.role],
    ...(user.tlArea ? [['Área TL', user.tlArea] as [string, string]] : []),
    ['Estado', user.status === 'ACTIVE' ? 'Activo' : 'Inactivo'],
    ['Grupo académico', user.academicGroupId ?? 'Sin asignar'],
    ['Fecha de registro', new Date(user.createdAt).toLocaleString('es-CO')],
    ['ID', user.id],
  ];

  return (
    <div className="mt-5 space-y-4">
      <div
        role="status"
        className="flex items-center gap-2 rounded-xl bg-status-success-soft px-3.5 py-3 text-sm font-semibold text-status-success"
      >
        <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span>Usuario registrado correctamente.</span>
      </div>

      <dl className="grid gap-3 sm:grid-cols-2">
        {details.map(([term, value]) => (
          <div key={term} className="min-w-0">
            <dt className="text-xs font-semibold text-fg-muted">{term}</dt>
            <dd className="text-sm break-words text-fg">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="text-xs text-fg-muted">
        La contraseña inicial es el número de documento registrado.
      </p>

      <Button className="w-full cursor-pointer sm:w-auto" onClick={onBack} autoFocus>
        Registrar otro usuario
      </Button>
    </div>
  );
}
