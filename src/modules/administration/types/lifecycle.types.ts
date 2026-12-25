import type {
  CohortPhase,
  CohortStatus,
  Role,
  TlArea,
  UserStatus,
} from '@/shared/types/api.types';

/** PROVISIONAL: item of GET /users and GET /cohorts/:id/coders (not in the backend contract). */
export interface LifecycleUser {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  tlArea: TlArea | null;
  status: UserStatus;
  academicGroupId: string | null;
  cohortId: string | null;
}

/** PROVISIONAL: item of GET /cohorts (in the contract, not implemented by the backend yet). */
export interface Cohort {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  currentPhase: CohortPhase;
  status: CohortStatus;
}

/** 200 response of PATCH /users/:id/status. */
export interface DeactivateUserResponse {
  id: string;
  status: UserStatus;
  releasedMembershipCount: number;
}

export interface GraduateCohortPayload {
  cohortId: string;
  /** CODERs of the cohort that keep their role. Empty means full graduation. */
  excludeUserIds: string[];
}

/** 200 response of POST /cohorts/:id/graduate. */
export interface GraduateCohortResponse {
  id: string;
  status: CohortStatus;
  currentPhase: CohortPhase;
  graduatedUserIds: string[];
}
