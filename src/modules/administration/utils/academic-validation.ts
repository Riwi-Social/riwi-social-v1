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
 *  - Academic group: name, cohort and specialty are required (no team-size limits: a group is a whole classroom).
 *  - Assign TL: group and TL are required (+ a local duplicate warning).
 */
import type {
  AcademicGroupFormValues,
  AssignTlFormValues,
  CohortDatesFormValues,
  CohortEditFormValues,
  CohortFormValues,
  FormErrors,
  TlAssignmentView,
} from '../types/academic.types';

const DATE_INPUT_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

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

/** "Editar cohorte" form: only the dates are validated (status is a fixed list). */
export function validateCohortEditForm(values: CohortEditFormValues): FormErrors<CohortEditFormValues> {
  return validateCohortDates(values);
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
 * "Asignar Team Leader" form: group and TL are required (the TL specialty is read from the profile).
 * `existingAssignments` feeds a local warning for a TL already assigned to the group
 * (duplicate key = group + TL, whatever the area). The server enforces it too (409).
 */
export function validateAssignTlForm(
  values: AssignTlFormValues,
  existingAssignments: readonly Pick<TlAssignmentView, 'groupId' | 'tlId'>[] = [],
): FormErrors<AssignTlFormValues> {
  const isDuplicate =
    values.groupId !== '' &&
    values.tlId !== '' &&
    existingAssignments.some(
      (item) => item.groupId === values.groupId && item.tlId === values.tlId,
    );

  return compact<AssignTlFormValues>({
    groupId: validateRequiredText(values.groupId, 'Selecciona un grupo.'),
    tlId:
      validateRequiredText(values.tlId, 'Selecciona un Team Leader.') ??
      (isDuplicate ? 'Este Team Leader ya está asignado a este grupo.' : undefined),
  });
}
