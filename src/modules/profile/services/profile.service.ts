import profileMock from '../mocks/profile.mock.json';

import type { AuthUser } from '@/shared/types/api.types';

import type {
  ProfileDetails,
  UpdateMyProfilePayload,
  UserProfile,
} from '../types/profile.types';

/**
 * Extended profile data not available in the auth session (bio, skills,
 * links, activity). Kept in memory so edits persist while the backend
 * endpoint (PATCH /api/v1/users/me) is not available.
 */
let detailsStore: ProfileDetails = {
  bio_es: profileMock.bio_es,
  bio_en: profileMock.bio_en,
  location: profileMock.location,
  cohort: profileMock.cohort,
  clan: profileMock.clan,
  github_url: profileMock.github_url,
  linkedin_url: profileMock.linkedin_url,
  skills: profileMock.skills,
  recent_activity: profileMock.recent_activity,
};

/**
 * Builds the profile view model. Identity fields come from the authenticated
 * user (auth.store); the rest comes from the extended details.
 */
function buildProfile(user: AuthUser, details: ProfileDetails): UserProfile {
  return {
    ...details,
    id: user.id,
    full_name: user.fullName,
    role: user.role,
    email: user.email,
    avatar_url: user.avatarUrl,
  };
}

/**
 * Handles profile data requests (mock-backed until the API is ready).
 */
export const profileService = {
  /**
   * Retrieves the technical profile of the authenticated user.
   *
   * @param user - The authenticated user taken from auth.store.
   */
  getProfile: async (user: AuthUser): Promise<UserProfile> => buildProfile(user, detailsStore),

  /**
   * Updates the authenticated user's technical profile.
   *
   * @param user - The authenticated user taken from auth.store.
   * @param payload - Fields to update.
   */
  updateMyProfile: async (
    user: AuthUser,
    payload: UpdateMyProfilePayload,
  ): Promise<UserProfile> => {
    const { avatar_url: _avatar, ...changes } = payload;
    void _avatar;
    detailsStore = { ...detailsStore, ...changes } as ProfileDetails;
    return buildProfile(user, detailsStore);
  },
};
