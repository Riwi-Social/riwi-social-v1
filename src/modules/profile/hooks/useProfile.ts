import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '@/store/auth.store';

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
 * Retrieves the technical profile of the authenticated user.
 * Identity data is read from auth.store.
 */
export function useProfile() {
  const user = useAuthStore((state) => state.user);

  return useQuery({
    queryKey: PROFILE_QUERY_KEYS.detail(user?.id ?? ''),
    queryFn: () => profileService.getProfile(user!),
    enabled: Boolean(user),
  });
}

/**
 * Updates the authenticated user's technical profile.
 */
export function useUpdateMyProfile() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  return useMutation({
    mutationFn: (payload: UpdateMyProfilePayload) => {
      if (!user) throw new Error('Not authenticated');
      return profileService.updateMyProfile(user, payload);
    },

    onSuccess: (updatedProfile) => {
      queryClient.setQueryData(
        PROFILE_QUERY_KEYS.detail(updatedProfile.id),
        updatedProfile,
      );
    },
  });
}
