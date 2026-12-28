import { ApiClientError } from '@/services/api/api-client';
import type { TlArea } from '@/shared/types/api.types';
import type { ProvisionableRole } from '../types/users.types';

export interface UserFormValues {
  fullName: string;
  email: string;
  documentNumber: string;
  role: ProvisionableRole;
  tlArea: TlArea | '';
  academicGroupId: string;
}

export type UserFormErrors = Partial<Record<keyof UserFormValues, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const FIELD_MESSAGES: Record<keyof UserFormValues, string> = {
  fullName: 'El nombre debe tener entre 2 y 150 caracteres.',
  email: 'Ingresa un correo válido de máximo 180 caracteres.',
  documentNumber: 'El documento debe tener entre 8 y 10 caracteres.',
  role: 'Selecciona un rol válido.',
  tlArea: 'Selecciona el área del Team Leader.',
  academicGroupId: 'El ID del grupo debe ser un UUID válido.',
};

/** Mirrors the backend CreateUserDto constraints (POST /users). */
export function validateUserForm(values: UserFormValues): UserFormErrors {
  const errors: UserFormErrors = {};
  const fullName = values.fullName.trim();
  const email = values.email.trim();
  const documentNumber = values.documentNumber.trim();
  const groupId = values.academicGroupId.trim();

  if (fullName.length < 2 || fullName.length > 150) errors.fullName = FIELD_MESSAGES.fullName;
  if (!EMAIL_REGEX.test(email) || email.length > 180) errors.email = FIELD_MESSAGES.email;
  if (documentNumber.length < 8 || documentNumber.length > 10) {
    errors.documentNumber = FIELD_MESSAGES.documentNumber;
  }
  if (values.role === 'TL' && !values.tlArea) errors.tlArea = FIELD_MESSAGES.tlArea;
  if (groupId && !UUID_REGEX.test(groupId)) {
    errors.academicGroupId = FIELD_MESSAGES.academicGroupId;
  }

  return errors;
}

/** Translates the backend's English error responses into Spanish form feedback. */
export function mapCreateUserError(error: Error): {
  fieldErrors: UserFormErrors;
  formError: string | null;
} {
  const fieldErrors: UserFormErrors = {};

  if (!(error instanceof ApiClientError)) {
    return { fieldErrors, formError: 'No se pudo conectar con el servidor. Intenta nuevamente.' };
  }

  if (error.statusCode === 409) {
    fieldErrors.email = 'Este correo ya está registrado.';
  } else if (error.statusCode === 400) {
    const raw = error.details?.message ?? error.message;
    for (const message of Array.isArray(raw) ? raw : [raw]) {
      if (message.startsWith('Academic group')) {
        fieldErrors.academicGroupId = 'El grupo académico no existe.';
        continue;
      }
      // class-validator messages start with the property name.
      const field = (Object.keys(FIELD_MESSAGES) as (keyof UserFormValues)[]).find((key) =>
        message.startsWith(key),
      );
      if (field) fieldErrors[field] = FIELD_MESSAGES[field];
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors, formError: 'Revisa los campos marcados.' };
  }

  const formError =
    error.statusCode === 403
      ? 'No tienes permisos para registrar usuarios.'
      : error.statusCode === 401
        ? 'Tu sesión expiró. Vuelve a iniciar sesión.'
        : error.statusCode === 400
          ? 'El servidor rechazó los datos enviados. Revisa el formulario.'
          : 'No fue posible registrar el usuario. Intenta nuevamente.';

  return { fieldErrors, formError };
}
