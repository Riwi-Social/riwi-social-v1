import { apiClient } from '@/services/api/api-client';
import type {
  Cohort,
  DeactivateUserResponse,
  GraduateCohortPayload,
  GraduateCohortResponse,
  LifecycleUser,
} from '../types/lifecycle.types';

// Lets HU-12 use the simulated backend without affecting HU-08. When unset or empty,
// apiClient falls back to VITE_API_URL.
const options = {
  baseUrl: (import.meta.env.VITE_LIFECYCLE_API_URL as string | undefined) || undefined,
};

export const lifecycleService = {
  /** PROVISIONAL endpoint: adapt when the backend defines the admin user list. */
  getUsers: () => apiClient.get<LifecycleUser[]>('/users', options),

  /** PROVISIONAL response shape: GET /cohorts is not implemented by the backend yet. */
  getCohorts: () => apiClient.get<Cohort[]>('/cohorts', options),

  /** PROVISIONAL endpoint: not part of the backend contract. */
  getCohortCoders: (cohortId: string) =>
    apiClient.get<LifecycleUser[]>(`/cohorts/${cohortId}/coders`, options),

  deactivateUser: (userId: string) =>
    apiClient.patch<DeactivateUserResponse>(
      `/users/${userId}/status`,
      { status: 'INACTIVE' },
      options,
    ),

  graduateCohort: ({ cohortId, excludeUserIds }: GraduateCohortPayload) =>
    apiClient.post<GraduateCohortResponse>(
      `/cohorts/${cohortId}/graduate`,
      excludeUserIds.length > 0 ? { excludeUserIds } : {},
      options,
    ),
};
