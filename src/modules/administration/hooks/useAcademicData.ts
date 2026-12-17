import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import {
  getAcademicGroups,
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
  const tlUsersQuery = useQuery({ queryKey: academicKeys.tlUsers(), queryFn: getTlUsers });
  const assignmentsQuery = useQuery({
    queryKey: academicKeys.tlAssignments(),
    queryFn: getTlAssignments,
  });
  const queries = [cohortsQuery, groupsQuery, tlUsersQuery, assignmentsQuery];

  const cohorts = cohortsQuery.data ?? EMPTY_COHORTS;

  const groups = useMemo<AcademicGroupView[]>(
    () => (groupsQuery.data ?? []).map((group) => ({ ...group, specialty: group.specialty ?? '' })),
    [groupsQuery.data],
  );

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

  const assignments = useMemo<TlAssignmentView[]>(() => {
    const names = new Map(tlCandidates.map((tl) => [tl.id, tl.fullName]));
    return (assignmentsQuery.data ?? []).map((item) => ({
      groupId: item.academicGroupId,
      tlId: item.tlId,
      tlFullName: names.get(item.tlId) ?? 'Team Leader desconocido',
      area: item.area,
    }));
  }, [assignmentsQuery.data, tlCandidates]);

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
