import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import {
  getAcademicGroups,
  getCoders,
  getCohorts,
  getTlAssignments,
  getTlUsers,
} from '../services/academic.service';
import type { AcademicGroupView, Cohort, TlAssignmentView, TlCandidate } from '../types/academic.types';
import { academicKeys } from './academicQueryKeys';

const EMPTY_COHORTS: Cohort[] = [];

/**
 * Reads cohorts, groups, TLs and assignments and assembles the views the screen renders.
 * TLs and assignments come from mock-only endpoints (not in the contract).
 */
export function useAcademicData() {
  const cohortsQuery = useQuery({ queryKey: academicKeys.cohorts(), queryFn: getCohorts });
  const groupsQuery = useQuery({ queryKey: academicKeys.groups(), queryFn: getAcademicGroups });
  const codersQuery = useQuery({ queryKey: academicKeys.coders(), queryFn: getCoders });
  const tlUsersQuery = useQuery({ queryKey: academicKeys.tlUsers(), queryFn: getTlUsers });
  const assignmentsQuery = useQuery({
    queryKey: academicKeys.tlAssignments(),
    queryFn: getTlAssignments,
  });
  const queries = [cohortsQuery, groupsQuery, codersQuery, tlUsersQuery, assignmentsQuery];

  const cohorts = cohortsQuery.data ?? EMPTY_COHORTS;

  const tlCandidates = useMemo<TlCandidate[]>(
    () =>
      (tlUsersQuery.data ?? []).map(({ id, fullName, email, tlArea }) => ({
        id,
        fullName,
        email,
        tlArea,
      })),
    [tlUsersQuery.data],
  );

  // The TL specialty comes from the TL profile, not from the assignment.
  const assignments = useMemo<TlAssignmentView[]>(() => {
    const tls = new Map(tlCandidates.map((tl) => [tl.id, tl]));
    return (assignmentsQuery.data ?? []).map((item) => ({
      groupId: item.academicGroupId,
      tlId: item.tlId,
      tlFullName: tls.get(item.tlId)?.fullName ?? 'Team Leader desconocido',
      tlArea: tls.get(item.tlId)?.tlArea ?? null,
    }));
  }, [assignmentsQuery.data, tlCandidates]);

  const groups = useMemo<AcademicGroupView[]>(() => {
    const coderCounts = new Map<string, number>();
    for (const coder of codersQuery.data ?? []) {
      if (coder.academicGroupId) coderCounts.set(coder.academicGroupId, (coderCounts.get(coder.academicGroupId) ?? 0) + 1);
    }
    const tlCounts = new Map<string, number>();
    for (const item of assignmentsQuery.data ?? []) {
      tlCounts.set(item.academicGroupId, (tlCounts.get(item.academicGroupId) ?? 0) + 1);
    }
    return (groupsQuery.data ?? []).map((group) => ({
      ...group,
      specialty: group.specialty ?? '',
      coderCount: coderCounts.get(group.id) ?? 0,
      tlCount: tlCounts.get(group.id) ?? 0,
    }));
  }, [groupsQuery.data, codersQuery.data, assignmentsQuery.data]);



  const status: 'loading' | 'error' | 'ready' = queries.some((q) => q.isError)
    ? 'error'
    : queries.some((q) => q.isPending)
      ? 'loading'
      : 'ready';

  return {
    status,
    cohorts,
    groups,
    tlCandidates,
    assignments,
    /** Retries only the queries that failed. */
    retry: () => queries.filter((q) => q.isError).forEach((q) => void q.refetch()),
  };
}
