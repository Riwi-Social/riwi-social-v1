
import profileMock from '../mocks/profile.mock.json';

import type { UserProfile } from '../types/profile.types';

/**
 * Handles profile data requests using local mock data.
 */
export const profileService = {
  /**
   * Retrieves a user's technical profile by their ID.
   *
   * @param userId - The unique identifier of the user.
   * @returns The requested user's technical profile.
   */
  getProfile: async (userId: string): Promise<UserProfile> => {
    if (profileMock.id !== userId) {
      throw new Error('Profile not found');
    }

    return profileMock as UserProfile;
  },

  /**
   * Simulates updating the authenticated user's technical profile.
   *
   * @returns The current mock profile.
   */
  updateMyProfile: async (): Promise<UserProfile> => {
    return profileMock as UserProfile;
  },
};
