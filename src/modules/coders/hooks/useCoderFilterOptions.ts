import { useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { ExploreCodersResponse } from '../types/coder.types';
import { CODERS_QUERY_KEYS } from './useExploreCoders';

export interface CoderFilterOptions {
  groups: string[];
  skills: string[];
}

const sortAlphabetically = (values: Set<string>): string[] =>
  [...values].sort((a, b) => a.localeCompare(b, 'es'));

/**
 * Suggestions for the clan and skill filters, built only from directory data
 * already returned by the API (every cached page), since the project exposes no
 * catalogue endpoint for groups or skills yet. Nothing is invented client-side.
 */
export function useCoderFilterOptions(
  current: ExploreCodersResponse | undefined,
): CoderFilterOptions {
  const queryClient = useQueryClient();

  return useMemo(() => {
    const groups = new Set<string>();
    const skills = new Set<string>();

    const cachedPages = queryClient.getQueriesData<ExploreCodersResponse>({
      queryKey: CODERS_QUERY_KEYS.all,
    });
    const pages = [current, ...cachedPages.map(([, data]) => data)];

    for (const page of pages) {
      for (const coder of page?.data ?? []) {
        groups.add(coder.academicGroup.name);
        for (const skill of coder.skills) skills.add(skill.name);
      }
    }

    return { groups: sortAlphabetically(groups), skills: sortAlphabetically(skills) };
  }, [current, queryClient]);
}
