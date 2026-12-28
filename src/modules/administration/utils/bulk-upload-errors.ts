import { ApiClientError } from '@/services/api/api-client';
import type { BulkUploadRowError } from '../types/users.types';
import { CSV_MESSAGES } from './csv-preview';

/** Translates the backend's English row reasons; matched by prefix. */
const REASONS: [string, string][] = [
  ['CSV file must include', CSV_MESSAGES.empty],
  ['CSV exceeds maximum', CSV_MESSAGES.tooManyRows],
  ['Missing required CSV headers', `${CSV_MESSAGES.missingHeaders}.`],
  ['fullName must be', CSV_MESSAGES.fullName],
  ['Invalid email format', CSV_MESSAGES.email],
  ['Duplicate email within', CSV_MESSAGES.duplicateEmail],
  ['Email already exists', CSV_MESSAGES.existingEmail],
  ['Invalid role', CSV_MESSAGES.role],
  ['documentNumber must be', CSV_MESSAGES.documentNumber],
  ['tlArea is required', CSV_MESSAGES.tlArea],
  ['academicGroupId must be', CSV_MESSAGES.academicGroupId],
  ['Academic group does not exist', CSV_MESSAGES.missingGroup],
];

function translateReason(reason: string): string {
  return REASONS.find(([prefix]) => reason.startsWith(prefix))?.[1] ?? 'Valor no válido.';
}

export function mapBulkUploadError(error: Error): {
  message: string;
  rowErrors: BulkUploadRowError[];
} {
  if (!(error instanceof ApiClientError)) {
    return {
      message:
        'No se recibió respuesta del servidor. Verifica si los usuarios se crearon antes de reintentar.',
      rowErrors: [],
    };
  }

  const details = error.details as { errors?: BulkUploadRowError[] } | undefined;

  if (error.statusCode === 422 && Array.isArray(details?.errors)) {
    return {
      message: 'La carga falló. No se creó ningún usuario.',
      rowErrors: details.errors.map((rowError) => ({
        ...rowError,
        reason: translateReason(rowError.reason),
      })),
    };
  }

  const messages: Record<number, string> = {
    400: 'El servidor rechazó el archivo. Verifica que sea un CSV válido.',
    401: 'Tu sesión expiró. Vuelve a iniciar sesión.',
    403: 'No tienes permisos para cargar usuarios.',
    413: 'El archivo supera el límite de 2 MB.',
  };

  return {
    message: messages[error.statusCode] ?? 'No fue posible procesar el archivo. Intenta nuevamente.',
    rowErrors: [],
  };
}
