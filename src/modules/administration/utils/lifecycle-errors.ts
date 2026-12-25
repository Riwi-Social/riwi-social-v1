import { ApiClientError } from '@/services/api/api-client';

type Operation = 'deactivate' | 'graduate';

const BY_STATUS: Record<Operation, Record<number, string>> = {
  deactivate: {
    400: 'El servidor rechazó la solicitud de desactivación.',
    403: 'No tienes permisos para desactivar usuarios.',
    404: 'El usuario no existe.',
    409: 'El usuario ya está inactivo.',
  },
  graduate: {
    400: 'El servidor rechazó la solicitud de graduación.',
    403: 'No tienes permisos para graduar cohortes.',
    404: 'La cohorte no existe.',
    409: 'La cohorte ya está finalizada.',
  },
};

/** Translates the backend's English errors into Spanish dialog feedback. */
export function mapLifecycleError(error: Error, operation: Operation): string {
  if (!(error instanceof ApiClientError)) {
    return 'No se recibió respuesta del servidor. Verifica si el cambio se aplicó antes de reintentar.';
  }

  if (error.statusCode === 401) return 'Tu sesión expiró. Vuelve a iniciar sesión.';

  if (error.message.startsWith('excludeUserIds contains')) {
    return 'Algunos usuarios excluidos no son CODER de esta cohorte. Revisa la selección.';
  }

  return (
    BY_STATUS[operation][error.statusCode] ??
    'No fue posible completar la operación. Intenta nuevamente.'
  );
}
