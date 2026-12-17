import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  assignTl,
  createAcademicGroup,
  createCohort,
  updateCohortDates,
} from '../services/academic.service';
import type { AssignTlPayload, UpdateCohortPayload } from '../types/academic.types';
import { academicKeys } from './academicQueryKeys';

/** Each mutation invalidates the queries it affects, so the screen refetches fresh data. */

export function useCreateCohort() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCohort,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: academicKeys.cohorts() }),
  });
}

export function useUpdateCohortDates() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ cohortId, payload }: { cohortId: string; payload: UpdateCohortPayload }) =>
      updateCohortDates(cohortId, payload),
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
