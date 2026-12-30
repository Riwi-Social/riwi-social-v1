import type { CohortStatus } from '@/shared/types/api.types';
import { apiClient } from '@/services/api/api-client';
import type {
  AcademicGroup,
  AssignTlPayload,
  CoderRecord,
  Cohort,
  CreateAcademicGroupPayload,
  CreateCohortPayload,
  TlAssignmentRecord,
  TlUserRecord,
  UpdateCohortPayload,
} from '../types/academic.types';

/* ------------------------------------------------------------------ */
/* Contract endpoints (contracts/api-and-events.md, HU-06)             */
/* ------------------------------------------------------------------ */

export const getCohorts = () => apiClient.get<Cohort[]>('/cohorts');

export const createCohort = (payload: CreateCohortPayload) =>
  apiClient.post<Cohort>('/cohorts', payload);

/**
 * MOCK-ONLY extension: `status` (finish / reactivate a cohort) is not in the contract.
 * The mock server enforces "only one ACTIVE cohort" on it; the real backend may differ.
 */
export type UpdateCohortRequest = UpdateCohortPayload & { status?: CohortStatus };

export const updateCohort = (cohortId: string, payload: UpdateCohortRequest) =>
  apiClient.patch<Cohort>(`/cohorts/${cohortId}`, payload);

/** `specialty` only exists in the mock server; the real backend does not return it. */
export type AcademicGroupRecord = AcademicGroup & { specialty?: string };

export const getAcademicGroups = () => apiClient.get<AcademicGroupRecord[]>('/academic-groups');

/**
 * MOCK-ONLY extension: `specialty` is NOT part of the contract, so it is not in
 * `CreateAcademicGroupPayload`. It is only accepted by the JSON Server mock.
 */
export type CreateAcademicGroupRequest = CreateAcademicGroupPayload & { specialty?: string };

export const createAcademicGroup = (payload: CreateAcademicGroupRequest) =>
  apiClient.post<AcademicGroupRecord>('/academic-groups', payload);

export const assignTl = (groupId: string, payload: AssignTlPayload) =>
  apiClient.post<TlAssignmentRecord>(`/academic-groups/${groupId}/tls`, payload);

/* ------------------------------------------------------------------ */
/* MOCK-ONLY reads: the contract has no endpoint to list TLs or        */
/* assignments. They exist only in mock-server (JSON Server).          */
/* ------------------------------------------------------------------ */

/** Every coder (group member). The relation to a group is `academicGroupId`. */
export const getCoders = () => apiClient.get<CoderRecord[]>('/users?role=CODER');

/** Coders of one group (JSON Server filter on the mock). */
export const getGroupCoders = (groupId: string) =>
  apiClient.get<CoderRecord[]>(`/users?role=CODER&academicGroupId=${encodeURIComponent(groupId)}`);

export const getTlUsers = () => apiClient.get<TlUserRecord[]>('/users?role=TL');

export const getTlAssignments = () => apiClient.get<TlAssignmentRecord[]>('/academic-group-tls');
