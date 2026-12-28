import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getPublicShowcase,
  saveShowcaseSelections,
} from '../services/showcase.service';
import type { ShowcaseResponse } from '../types/showcase.types';

export const showcaseKeys = {
  all: ['showcase'] as const,
  detail: (token: string) => ['showcase', token] as const,
};

export function useShowcaseQuery(token: string) {
  return useQuery({
    queryKey: showcaseKeys.detail(token),
    queryFn: () => getPublicShowcase(token),
    enabled: Boolean(token.trim()),
    retry: false,
    staleTime: 60_000,
  });
}

export function useShowcaseSelectionsMutation(token: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (coderIds: string[]) => saveShowcaseSelections(token, coderIds),
    onSuccess: (response) => {
      const selectedSet = new Set(response.selectedCoderIds);
      queryClient.setQueryData<ShowcaseResponse>(
        showcaseKeys.detail(token),
        (current) => {
          if (!current) return current;
          return {
            ...current,
            candidates: current.candidates.map((candidate) => ({
              ...candidate,
              selectedForInterview: selectedSet.has(candidate.id),
            })),
          };
        },
      );
    },
  });
}
