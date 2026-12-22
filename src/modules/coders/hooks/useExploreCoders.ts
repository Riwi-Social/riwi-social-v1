import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ApiClientError } from '@/services/api/api-client';
import { codersService } from '../services/coders.service';
import type { ExploreCodersQuery } from '../types/coder.types';

/** Hierarchical query keys of the directory. */
export const CODERS_QUERY_KEYS = {
  all: ['coders'] as const,
  explore: (query: ExploreCodersQuery) =>
    [
      'coders',
      'explore',
      {
        search: query.search.trim(),
        group: query.group.trim(),
        skill: query.skill.trim(),
        page: query.page,
        limit: query.limit,
      },
    ] as const,
};

/** Client errors (4xx) are deterministic, so only server/network failures are retried once. */
const shouldRetry = (failureCount: number, error: Error): boolean => {
  if (error instanceof ApiClientError && error.statusCode < 500) return false;
  return failureCount < 1;
};

/**
 * Fetches one page of the cohort directory (GET /users/explore).
 *
 * - The key contains every filter and the page, so each combination is cached
 *   independently and results always match the filters on screen.
 * - TanStack Query passes an AbortSignal that is aborted when the key changes,
 *   so a slow response for an old search can never overwrite a newer one.
 * - Previous data is kept while the next page/filter loads to avoid layout jumps.
 */
export function useExploreCoders(query: ExploreCodersQuery) {
  return useQuery({
    queryKey: CODERS_QUERY_KEYS.explore(query),
    queryFn: ({ signal }) => codersService.explore(query, signal),
    placeholderData: keepPreviousData,
    retry: shouldRetry,
  });
}
