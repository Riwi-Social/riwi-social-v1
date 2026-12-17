import type {
  AcademicGroupType,
  CohortPhase,
  CohortStatus,
  TlArea,
} from '@/shared/types/api.types';

const MONTHS_ES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sept',
  'oct',
  'nov',
  'dic',
] as const;

export const COHORT_PHASE_LABELS: Record<CohortPhase, string> = {
  BASIC: 'Básica',
  ADVANCED: 'Avanzada',
  GRADUATED: 'Graduada',
};

export const COHORT_STATUS_LABELS: Record<CohortStatus, string> = {
  ACTIVE: 'Activa',
  FINISHED: 'Finalizada',
};

export const GROUP_TYPE_LABELS: Record<AcademicGroupType, string> = {
  CLAN: 'Clan',
  ROUTE: 'Ruta',
};

export const TL_AREA_LABELS: Record<TlArea, string> = {
  DEV: 'DEV',
  HSE: 'HSE',
  ENGLISH: 'ENGLISH',
};

export const TL_AREAS: readonly TlArea[] = ['DEV', 'HSE', 'ENGLISH'];
export const GROUP_TYPES: readonly AcademicGroupType[] = ['CLAN', 'ROUTE'];

/**
 * Formats an ISO 8601 date as "8 de nov de 2026".
 * Calendar dates are read in UTC so the day never shifts with the browser timezone.
 */
export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return `${date.getUTCDate()} de ${MONTHS_ES[date.getUTCMonth()]} de ${date.getUTCFullYear()}`;
}

/** "8 de nov de 2026 — 8 de may de 2027". */
export function formatDateRange(startIso: string, endIso: string): string {
  return `${formatDate(startIso)} — ${formatDate(endIso)}`;
}

/** ISO 8601 -> `yyyy-mm-dd` for `<input type="date">`. */
export function toDateInputValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

/** `yyyy-mm-dd` from `<input type="date">` -> ISO 8601 UTC (midnight). */
export function fromDateInputValue(value: string): string {
  return `${value}T00:00:00.000Z`;
}

/** "Fase básica" / "Fase avanzada" / "Fase graduada". */
export function formatPhase(phase: CohortPhase): string {
  return `Fase ${COHORT_PHASE_LABELS[phase].toLowerCase()}`;
}

/** "1 grupo" / "2 grupos" / "0 grupos". */
export function formatGroupCount(count: number): string {
  return `${count} ${count === 1 ? 'grupo' : 'grupos'}`;
}

/** Team-size summary "5 / 6", or "5" when min equals max. */
export function formatTeamSize(min: number, max: number): string {
  return min === max ? `${min}` : `${min} / ${max}`;
}

/** "Equipos de 5 a 6 personas" / "Equipos de 5 personas". */
export function formatTeamSizeRange(min: number, max: number): string {
  return min === max ? `Equipos de ${min} personas` : `Equipos de ${min} a ${max} personas`;
}

/** "1 asignación" / "7 asignaciones" / "0 asignaciones". */
export function formatAssignmentCount(count: number): string {
  return `${count} ${count === 1 ? 'asignación' : 'asignaciones'}`;
}
