
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { profileService } from '../services/profile.service';
import type { UpdateMyProfilePayload } from '../types/profile.types';

/**
 * Query keys used to identify and manage profile queries.
 */
export const PROFILE_QUERY_KEYS = {
  all: ['profile'] as const,
  detail: (userId: string) => ['profile', userId] as const,
};

/**
 * Retrieves a user's technical profile.
 *
 * @param userId - The unique identifier of the user.
 */
export function useProfile(userId: string) {
  return useQuery({
    queryKey: PROFILE_QUERY_KEYS.detail(userId),
    queryFn: () => profileService.getProfile(userId),
    enabled: Boolean(userId),
  });
}

/**
 * Simulates updating the user's technical profile.
 */
export function useUpdateMyProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateMyProfilePayload) => {
      void payload;
      return profileService.updateMyProfile();
    },

    onSuccess: (updatedProfile) => {
      queryClient.setQueryData(
        PROFILE_QUERY_KEYS.detail(updatedProfile.id),
        updatedProfile,
      );

      queryClient.invalidateQueries({
        queryKey: PROFILE_QUERY_KEYS.all,
      });
    },
  });
}
