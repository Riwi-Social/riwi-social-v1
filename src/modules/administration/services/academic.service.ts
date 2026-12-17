import { apiClient } from '@/services/api/api-client';
import type {
  AcademicGroup,
  AssignTlPayload,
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

export const updateCohortDates = (cohortId: string, payload: UpdateCohortPayload) =>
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

export const getTlUsers = () => apiClient.get<TlUserRecord[]>('/users?role=TL');

export const getTlAssignments = () => apiClient.get<TlAssignmentRecord[]>('/academic-group-tls');
