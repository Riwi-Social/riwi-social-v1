import { isAuthMockEnabled } from '@/modules/auth/services/auth.mock';
import { ApiClientError } from '@/services/api/api-client';
import { useAuthStore } from '@/store/auth.store';

import profileMockData from '../mocks/profile.mock.json';
import type { UpdateMyProfilePayload, UserProfile } from '../types/profile.types';

/**
 * Dev-only profile mock. See docs/DEV_AUTH_MOCK.md.
 *
 * It is tied to the auth mock flag on purpose: a mocked session carries a fake
 * JWT, so real `/users/*` calls would be rejected with 401. Outside
 * `import.meta.env.DEV` it is never enabled, and it is never used as a
 * fallback when the real backend fails.
 */
export const isProfileMockEnabled = isAuthMockEnabled;

const MOCK_DELAY_MS = 300;

type MockProfileDetails = Omit<UserProfile, 'id' | 'fullName' | 'role' | 'email'>;

/** Skill catalog used to resolve `skillIds` in the mock. */
const MOCK_SKILL_CATALOG = profileMockData.skills;

/** In-memory details so edits persist while the dev server is running. */
let mockDetails: MockProfileDetails = {
  ...profileMockData,
  avatarUrl: null,
};

const delay = () => new Promise<void>((resolve) => setTimeout(resolve, MOCK_DELAY_MS));

function getSessionUser() {
  const user = useAuthStore.getState().user;
  if (!user) {
    throw new ApiClientError(401, 'Sesión no válida.');
  }
  return user;
}

function buildProfile(): UserProfile {
  const user = getSessionUser();
  return {
    ...mockDetails,
    id: user.id,
    fullName: user.fullName,
    role: user.role,
    email: user.email,
    avatarUrl: mockDetails.avatarUrl ?? user.avatarUrl,
  };
}

export const profileMock = {
  /** Mirrors GET /users/:id for the authenticated mock user only. */
  async getProfile(userId: string): Promise<UserProfile> {
    await delay();
    const profile = buildProfile();
    if (profile.id !== userId) {
      throw new ApiClientError(404, 'Perfil no encontrado.');
    }
    return profile;
  },

  /** Mirrors PATCH /users/me. */
  async updateMyProfile(payload: UpdateMyProfilePayload): Promise<void> {
    await delay();
    getSessionUser();

    const { skillIds, ...changes } = payload;
    mockDetails = {
      ...mockDetails,
      ...changes,
      skills: skillIds
        ? MOCK_SKILL_CATALOG.filter((skill) => skillIds.includes(skill.id))
        : mockDetails.skills,
    };
  },
};
