/**
 * MOCK DATA — HU-06 (Gestión académica).
 *
 * Source: `./academic-data.json`, an unmodified copy of the repository's
 * `academic-data.json` (snake_case, DB-style). This file only adapts it to the
 * camelCase UI types. It is NOT backend data and must be replaced by
 * TanStack Query hooks once the API is integrated.
 *
 * Contract data (`Cohort`, `AcademicGroup`) and UI/mock-only data
 * (specialty labels, TL assignments, TL candidates) are exported separately.
 */
import type { AcademicGroupType, CohortPhase, CohortStatus, Role, TlArea, UserStatus } from '@/shared/types/api.types';
import type {
  AcademicGroup,
  AcademicGroupView,
  Cohort,
  TlAssignmentView,
  TlCandidate,
} from '../types/academic.types';
import rawData from './academic-data.json';

/* ------------------------------ Raw JSON shape ----------------------------- */

interface RawCohort {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  current_phase: CohortPhase;
  status: CohortStatus;
}

interface RawAcademicGroup {
  id: string;
  cohort_id: string;
  name: string;
  type: AcademicGroupType;
  specialty: string;
  min_team_size: number;
  max_team_size: number;
}

interface RawUser {
  id: string;
  full_name: string;
  email: string;
  role: Role;
  tl_area: TlArea | null;
  status: UserStatus;
  academic_group_id: string | null;
}

interface RawAcademicGroupTl {
  academic_group_id: string;
  tl_id: string;
  area: TlArea;
}

interface RawAcademicData {
  cohorts: RawCohort[];
  academic_groups: RawAcademicGroup[];
  users: RawUser[];
  academic_group_tls: RawAcademicGroupTl[];
}

const data = rawData as RawAcademicData;

/* ------------------------- Specialty label derivation ---------------------- */

/**
 * Derives a readable label from a specialty code without altering the source:
 * `NODE_NEST_AM` -> "Node Nest AM", `DATA_ANALYTICS` -> "Data Analytics".
 * Tokens of up to 2 characters (AM, PM, AI, TS...) stay uppercase.
 */
export function formatSpecialtyLabel(code: string): string {
  return code
    .split('_')
    .filter(Boolean)
    .map((token) =>
      token.length <= 2
        ? token.toUpperCase()
        : token.charAt(0).toUpperCase() + token.slice(1).toLowerCase(),
    )
    .join(' ');
}

/* ------------------------------ Contract data ------------------------------ */

export const MOCK_COHORTS: Cohort[] = data.cohorts.map((cohort) => ({
  id: cohort.id,
  name: cohort.name,
  startDate: cohort.start_date,
  endDate: cohort.end_date,
  currentPhase: cohort.current_phase,
  status: cohort.status,
}));

export const MOCK_ACADEMIC_GROUPS: AcademicGroup[] = data.academic_groups.map((group) => ({
  id: group.id,
  cohortId: group.cohort_id,
  name: group.name,
  type: group.type,
  minTeamSize: group.min_team_size,
  maxTeamSize: group.max_team_size,
}));

/* ---------------------------- UI / mock-only data -------------------------- */

/** Groups as rendered by the UI: contract fields + derived specialty label. */
export const MOCK_GROUP_VIEWS: AcademicGroupView[] = data.academic_groups.map((group, index) => ({
  ...MOCK_ACADEMIC_GROUPS[index],
  specialty: formatSpecialtyLabel(group.specialty),
}));

/** Users with role `TL`. The `ADMIN` user in the source is not a TL candidate. */
export const MOCK_TL_CANDIDATES: TlCandidate[] = data.users
  .filter((user) => user.role === 'TL')
  .map((user) => ({
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    tlArea: user.tl_area,
  }));

const tlNameById = new Map(MOCK_TL_CANDIDATES.map((tl) => [tl.id, tl.fullName]));

export const MOCK_TL_ASSIGNMENTS: TlAssignmentView[] = data.academic_group_tls.map((item) => {
  const tlFullName = tlNameById.get(item.tl_id);
  if (tlFullName === undefined) {
    throw new Error(`Mock data error: TL "${item.tl_id}" is not a user with role TL`);
  }
  return {
    groupId: item.academic_group_id,
    tlId: item.tl_id,
    tlFullName,
    area: item.area,
  };
});
