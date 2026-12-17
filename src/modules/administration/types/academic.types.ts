import type {
  AcademicGroupType,
  CohortPhase,
  CohortStatus,
  TlArea,
} from '@/shared/types/api.types';

/* ------------------------------------------------------------------ */
/* 1. CONTRACT TYPES                                                   */
/*    Shapes backed by contracts/api-and-events.md (HU-06). JSON is    */
/*    camelCase, dates are ISO 8601 UTC.                               */
/*    Response bodies are not fully specified by the contract; the     */
/*    fields below follow the official enums and the HU-06 criteria.   */
/* ------------------------------------------------------------------ */

/** `GET /cohorts` item. */
export interface Cohort {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  currentPhase: CohortPhase;
  status: CohortStatus;
}

/** `GET /academic-groups` item. */
export interface AcademicGroup {
  id: string;
  cohortId: string;
  name: string;
  type: AcademicGroupType;
  minTeamSize: number;
  maxTeamSize: number;
}

/**
 * `POST /cohorts` (ADMIN). The contract only states `endDate >= startDate`.
 * `currentPhase` / `status` are NOT confirmed as accepted on creation, so they
 * are intentionally excluded until backend confirms.
 */
export interface CreateCohortPayload {
  name: string;
  startDate: string;
  endDate: string;
}

/** `PATCH /cohorts/:id` (ADMIN). Used only to readjust dates, even when running. */
export interface UpdateCohortPayload {
  startDate?: string;
  endDate?: string;
}

/**
 * `POST /academic-groups` (ADMIN). Requires `maxTeamSize >= minTeamSize`.
 * `specialty` is NOT part of the contract and must not be sent until confirmed.
 */
export interface CreateAcademicGroupPayload {
  name: string;
  type: AcademicGroupType;
  cohortId: string;
  minTeamSize: number;
  maxTeamSize: number;
}

/** `POST /academic-groups/:id/tls` (ADMIN). `area` is the TL area, not the group specialty. */
export interface AssignTlPayload {
  tlId: string;
  area: TlArea;
}

/* ------------------------------------------------------------------ */
/* 2. UI / MOCK-ONLY TYPES                                             */
/*    Not backed by the contract. Replace when the API is integrated.  */
/* ------------------------------------------------------------------ */

/**
 * Group as rendered by the UI. `specialty` is a free-text label from the
 * mockup (e.g. "Desarrollo web"); the contract does not define it.
 * It is a different concept from the TL area (`DEV` | `HSE` | `ENGLISH`).
 */
export interface AcademicGroupView extends AcademicGroup {
  specialty: string;
}

/** TL user as returned by the mock-only `GET /users?role=TL`. Not in the contract. */
export interface TlUserRecord {
  id: string;
  fullName: string;
  email: string;
  tlArea: TlArea | null;
}

/** Assignment record as returned by the mock-only `GET /academic-group-tls`. Not in the contract. */
export interface TlAssignmentRecord {
  id: string;
  academicGroupId: string;
  tlId: string;
  area: TlArea;
}

/**
 * TL-to-group assignment as rendered by the UI. The contract has no read
 * endpoint for assignments or TLs: this data is served only by the JSON Server mock.
 */
export interface TlAssignmentView {
  groupId: string;
  tlId: string;
  tlFullName: string;
  area: TlArea;
}

/** TL selectable in the "Asignar Team Leader" form. Mock-only (no read endpoint). */
export interface TlCandidate {
  id: string;
  fullName: string;
  email: string;
  tlArea: TlArea | null;
}

/* ------------------------------------------------------------------ */
/* 3. FORM STATE                                                       */
/*    Local, string-based values bound to inputs. Never sent as-is.    */
/* ------------------------------------------------------------------ */

export interface CohortFormValues {
  name: string;
  startDate: string; // yyyy-mm-dd (<input type="date">)
  endDate: string;
}

export type CohortDatesFormValues = Pick<CohortFormValues, 'startDate' | 'endDate'>;

export interface AcademicGroupFormValues {
  name: string;
  cohortId: string;
  type: AcademicGroupType;
  specialty: string; // UI-only
  minTeamSize: string;
  maxTeamSize: string;
}

export interface AssignTlFormValues {
  groupId: string;
  tlId: string;
  area: TlArea | '';
}

/** Field-level validation messages keyed by form field. */
export type FormErrors<T> = Partial<Record<keyof T, string>>;
