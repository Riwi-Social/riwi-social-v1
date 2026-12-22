import { apiClient } from '@/services/api/api-client';

import type { UpdateMyProfilePayload, UserProfile } from '../types/profile.types';
import { isProfileMockEnabled, profileMock } from './profile.mock';

/**
 * Profile HTTP calls. Every request goes through the shared `apiClient`, which
 * injects the Bearer JWT and handles 401/403 globally.
 */
export const profileService = {
  /**
   * Retrieves a user's technical profile.
   * GET /users/:id
   */
  getProfile: (userId: string): Promise<UserProfile> =>
    isProfileMockEnabled()
      ? profileMock.getProfile(userId)
      : apiClient.get<UserProfile>(`/users/${encodeURIComponent(userId)}`),

  /**
   * Updates the authenticated user's technical profile.
   * PATCH /users/me
   *
   * The response body is not specified by the contract, so callers should
   * refetch the profile instead of relying on it.
   */
  updateMyProfile: async (payload: UpdateMyProfilePayload): Promise<void> => {
    if (isProfileMockEnabled()) {
      await profileMock.updateMyProfile(payload);
      return;
    }
    await apiClient.patch<unknown>('/users/me', payload);
  },
};
