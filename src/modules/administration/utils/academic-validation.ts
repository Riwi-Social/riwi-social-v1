/**
 * Local (UI-only) validations for the HU-06 academic management forms.
 *
 * Pure functions: no React, no I/O, no shared state. Form values are strings
 * (see `academic.types.ts`). Each field validator returns an error message in
 * Spanish, or `undefined` when the value is valid. Form validators compose them
 * into a `FormErrors<T>` object that is empty when the form is valid.
 *
 * Only the rules stated by HU-06 are enforced:
 *  - Cohort: `endDate >= startDate`.
 *  - Academic group: `maxTeamSize >= minTeamSize`.
 *  - Assign TL: group, TL and area are required (+ a local duplicate warning).
 */
import type {
  AcademicGroupFormValues,
  AssignTlFormValues,
  CohortDatesFormValues,
  CohortFormValues,
  FormErrors,
  TlAssignmentView,
} from '../types/academic.types';

const DATE_INPUT_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const POSITIVE_INTEGER_PATTERN = /^\d+$/;

/* ------------------------------ Field validators --------------------------- */

/** Required, non-blank text. */
export function validateRequiredText(value: string, message: string): string | undefined {
  return value.trim() === '' ? message : undefined;
}

/** Required `yyyy-mm-dd` date (the value format of `<input type="date">`). */
export function validateRequiredDate(value: string, message: string): string | undefined {
  if (value.trim() === '') return message;
  return isValidDateInput(value) ? undefined : 'Ingresa una fecha válida.';
}

/** Required positive integer (> 0) written as a string. */
export function validatePositiveInteger(value: string, label: string): string | undefined {
  const trimmed = value.trim();
  if (trimmed === '') return `${label} es obligatorio.`;
  if (!POSITIVE_INTEGER_PATTERN.test(trimmed) || Number(trimmed) <= 0) {
    return `${label} debe ser un número entero positivo.`;
  }
  return undefined;
}

/**
 * `end >= start`. Returns an error only when both dates are valid and the end is
 * earlier than the start; missing or malformed dates are reported by
 * `validateRequiredDate`.
 */
export function validateDateRange(startDate: string, endDate: string): string | undefined {
  if (!isValidDateInput(startDate) || !isValidDateInput(endDate)) return undefined;
  // `yyyy-mm-dd` strings sort chronologically.
  return endDate < startDate
    ? 'La fecha de finalización no puede ser anterior a la fecha de inicio.'
    : undefined;
}

/**
 * `max >= min`. Returns an error only when both sizes are valid positive
 * integers; invalid or missing sizes are reported by `validatePositiveInteger`.
 */
export function validateTeamSizeRange(minTeamSize: string, maxTeamSize: string): string | undefined {
  if (validatePositiveInteger(minTeamSize, '') !== undefined) return undefined;
  if (validatePositiveInteger(maxTeamSize, '') !== undefined) return undefined;
  return Number(maxTeamSize) < Number(minTeamSize)
    ? 'El tamaño máximo no puede ser menor que el tamaño mínimo.'
    : undefined;
}

/* ------------------------------ Form validators ---------------------------- */

/** Start/end dates of a cohort. Also used by the "Editar fechas" form. */
export function validateCohortDates(values: CohortDatesFormValues): FormErrors<CohortDatesFormValues> {
  return compact<CohortDatesFormValues>({
    startDate: validateRequiredDate(values.startDate, 'La fecha de inicio es obligatoria.'),
    endDate:
      validateRequiredDate(values.endDate, 'La fecha de finalización es obligatoria.') ??
      validateDateRange(values.startDate, values.endDate),
  });
}

/** "Crear cohorte" form. */
export function validateCohortForm(values: CohortFormValues): FormErrors<CohortFormValues> {
  return compact<CohortFormValues>({
    name: validateRequiredText(values.name, 'El nombre es obligatorio.'),
    ...validateCohortDates(values),
  });
}

/** "Crear grupo" form. */
export function validateAcademicGroupForm(
  values: AcademicGroupFormValues,
): FormErrors<AcademicGroupFormValues> {
  return compact<AcademicGroupFormValues>({
    name: validateRequiredText(values.name, 'El nombre es obligatorio.'),
    cohortId: validateRequiredText(values.cohortId, 'Selecciona una cohorte.'),
    specialty: validateRequiredText(values.specialty, 'La especialidad es obligatoria.'),
    minTeamSize: validatePositiveInteger(values.minTeamSize, 'El tamaño mínimo'),
    maxTeamSize:
      validatePositiveInteger(values.maxTeamSize, 'El tamaño máximo') ??
      validateTeamSizeRange(values.minTeamSize, values.maxTeamSize),
  });
}

/* --------------------------------- Helpers --------------------------------- */

/** `true` when a `FormErrors` object has at least one message. */
export function hasErrors<T>(errors: FormErrors<T>): boolean {
  return Object.values(errors).some(Boolean);
}

function isValidDateInput(value: string): boolean {
  if (!DATE_INPUT_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Drops `undefined` entries so a valid form yields `{}`. */
function compact<T>(errors: Partial<Record<keyof T, string | undefined>>): FormErrors<T> {
  const result: FormErrors<T> = {};
  for (const key of Object.keys(errors) as (keyof T)[]) {
    const message = errors[key];
    if (message) result[key] = message;
  }
  return result;
}

/* ------------------------- Assign Team Leader form ------------------------- */

/**
 * "Asignar Team Leader" form: group, TL and area are required.
 * `existingAssignments` only feeds a local, UI-level warning about an assignment
 * that is already listed; it is not a backend rule.
 */
export function validateAssignTlForm(
  values: AssignTlFormValues,
  existingAssignments: readonly Pick<TlAssignmentView, 'groupId' | 'tlId' | 'area'>[] = [],
): FormErrors<AssignTlFormValues> {
  const isDuplicate =
    values.groupId !== '' &&
    values.tlId !== '' &&
    values.area !== '' &&
    existingAssignments.some(
      (item) =>
        item.groupId === values.groupId && item.tlId === values.tlId && item.area === values.area,
    );

  return compact<AssignTlFormValues>({
    groupId: validateRequiredText(values.groupId, 'Selecciona un grupo.'),
    tlId: validateRequiredText(values.tlId, 'Selecciona un Team Leader.'),
    area:
      validateRequiredText(values.area, 'Selecciona un área.') ??
      (isDuplicate ? 'Este Team Leader ya tiene esa área asignada en el grupo.' : undefined),
  });
}
