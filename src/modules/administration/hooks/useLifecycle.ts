import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useUiStore } from '@/store/ui.store';
import { lifecycleService } from '../services/lifecycle.service';
import type { GraduateCohortPayload } from '../types/lifecycle.types';

export const LIFECYCLE_QUERY_KEYS = {
  users: ['users'] as const,
  userList: ['users', 'list'] as const,
  cohorts: ['cohorts'] as const,
  cohortList: ['cohorts', 'list'] as const,
  cohortCoders: (cohortId: string) => ['cohorts', cohortId, 'coders'] as const,
  projects: ['projects'] as const,
};

// Deliberately outside the ['users'] prefix used by the HU-08 mutations.
export const LIFECYCLE_MUTATION_KEYS = {
  deactivate: ['lifecycle', 'deactivate-user'] as const,
  graduate: ['lifecycle', 'graduate-cohort'] as const,
};

export function useLifecycleUsers() {
  return useQuery({
    queryKey: LIFECYCLE_QUERY_KEYS.userList,
    queryFn: lifecycleService.getUsers,
  });
}

export function useCohorts() {
  return useQuery({
    queryKey: LIFECYCLE_QUERY_KEYS.cohortList,
    queryFn: lifecycleService.getCohorts,
  });
}

export function useCohortCoders(cohortId: string | null) {
  return useQuery({
    queryKey: LIFECYCLE_QUERY_KEYS.cohortCoders(cohortId ?? ''),
    queryFn: () => lifecycleService.getCohortCoders(cohortId as string),
    enabled: Boolean(cohortId),
  });
}

function useInvalidate() {
  const queryClient = useQueryClient();
  return (keys: QueryKey[]) =>
    Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
}

/** PATCH /users/:id/status (ADMIN). */
export function useDeactivateUser() {
  const invalidate = useInvalidate();
  const showToast = useUiStore((s) => s.showToast);

  return useMutation({
    mutationKey: LIFECYCLE_MUTATION_KEYS.deactivate,
    mutationFn: (userId: string) => lifecycleService.deactivateUser(userId),
    onSuccess: ({ releasedMembershipCount }) =>
      showToast(`Usuario desactivado. Cupos liberados: ${releasedMembershipCount}.`, 'success'),
    // Also after errors: a 404, 409 or lost response means the cached data may be stale.
    onSettled: () =>
      invalidate([
        LIFECYCLE_QUERY_KEYS.users,
        LIFECYCLE_QUERY_KEYS.cohorts,
        LIFECYCLE_QUERY_KEYS.projects,
      ]),
  });
}

/** POST /cohorts/:id/graduate (ADMIN). */
export function useGraduateCohort() {
  const invalidate = useInvalidate();
  const showToast = useUiStore((s) => s.showToast);

  return useMutation({
    mutationKey: LIFECYCLE_MUTATION_KEYS.graduate,
    mutationFn: (payload: GraduateCohortPayload) => lifecycleService.graduateCohort(payload),
    onSuccess: ({ graduatedUserIds }) =>
      showToast(`Cohorte graduada. CODER graduados: ${graduatedUserIds.length}.`, 'success'),
    onSettled: () =>
      invalidate([LIFECYCLE_QUERY_KEYS.users, LIFECYCLE_QUERY_KEYS.cohorts]),
  });
}
