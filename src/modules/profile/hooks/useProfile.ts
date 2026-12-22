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
 * Retrieves the technical profile of the authenticated user (GET /users/:id).
 * The user id is read from auth.store.
 */
export function useProfile() {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    queryKey: PROFILE_QUERY_KEYS.detail(userId ?? ''),
    queryFn: () => {
      if (!userId) throw new Error('Not authenticated');
      return profileService.getProfile(userId);
    },
    enabled: Boolean(userId),
  });
}

/**
 * Updates the authenticated user's technical profile (PATCH /users/me),
 * then refetches it and keeps the session avatar in sync.
 */
export function useUpdateMyProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateMyProfilePayload) => profileService.updateMyProfile(payload),

    onSuccess: async (_data, payload) => {
      const { user, setUser } = useAuthStore.getState();
      if (!user) return;

      if (payload.avatarUrl !== undefined && payload.avatarUrl !== user.avatarUrl) {
        setUser({ ...user, avatarUrl: payload.avatarUrl });
      }

      await queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEYS.detail(user.id) });
    },
  });
}
