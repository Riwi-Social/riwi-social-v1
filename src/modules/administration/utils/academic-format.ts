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

/** Label for a TL specialty; `null` when the profile has none. */
export const formatTlArea = (area: TlArea | null): string => (area ? TL_AREA_LABELS[area] : 'Sin especialidad');

export const COHORT_STATUSES: readonly CohortStatus[] = ['ACTIVE', 'FINISHED'];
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

/** "1 integrante" / "18 integrantes". */
export function formatMemberCount(count: number): string {
  return `${count} ${count === 1 ? 'integrante' : 'integrantes'}`;
}

/** "1 asignación" / "7 asignaciones" / "0 asignaciones". */
export function formatAssignmentCount(count: number): string {
  return `${count} ${count === 1 ? 'asignación' : 'asignaciones'}`;
}
