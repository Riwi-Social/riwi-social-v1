import { apiClient } from '@/services/api/api-client';
import type { ExploreCodersQuery, ExploreCodersResponse } from '../types/coder.types';

/** Builds the query string, omitting blank text filters. */
function toQueryString(query: ExploreCodersQuery): string {
  const params = new URLSearchParams();
  const search = query.search.trim();
  const group = query.group.trim();
  const skill = query.skill.trim();

  if (search) params.set('search', search);
  if (group) params.set('group', group);
  if (skill) params.set('skill', skill);
  params.set('page', String(query.page));
  params.set('limit', String(query.limit));

  return params.toString();
}

/** Directory HTTP calls, always through the shared authenticated `apiClient`. */
export const codersService = {
  /**
   * GET /users/explore — paginated directory of the caller's cohort.
   * `signal` lets TanStack Query abort superseded requests.
   */
  explore: (query: ExploreCodersQuery, signal?: AbortSignal) =>
    apiClient.get<ExploreCodersResponse>(`/users/explore?${toQueryString(query)}`, {
      signal,
    }),
};
