import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  assignTl,
  createAcademicGroup,
  createCohort,
  updateCohort,
  type UpdateCohortRequest,
} from '../services/academic.service';
import type { AssignTlPayload } from '../types/academic.types';
import { academicKeys } from './academicQueryKeys';

/** Each mutation invalidates the queries it affects, so the screen refetches fresh data. */

export function useCreateCohort() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCohort,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: academicKeys.cohorts() }),
  });
}

export function useUpdateCohort() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ cohortId, payload }: { cohortId: string; payload: UpdateCohortRequest }) =>
      updateCohort(cohortId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: academicKeys.cohorts() }),
  });
}

export function useCreateAcademicGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAcademicGroup,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: academicKeys.groups() }),
  });
}

export function useAssignTl() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ groupId, payload }: { groupId: string; payload: AssignTlPayload }) =>
      assignTl(groupId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: academicKeys.tlAssignments() }),
  });
}
