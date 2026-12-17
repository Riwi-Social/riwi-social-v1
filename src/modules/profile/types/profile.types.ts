
/**
 * Represents the available user roles in the platform.
 */
export type UserRole = 'CODER' | 'GRADUATE' | 'TL' | 'ADMIN';

/**
 * Represents a technical skill associated with a user's profile.
 */
export interface ProfileSkill {
  id: string;
  name: string;
}

/**
 * Represents a recent activity entry shown in the profile timeline.
 */
export interface ProfileActivity {
  id: string;
  text: string;
  time_es: string;
  time_en: string;
}

/**
 * Extended profile data that is not part of the authenticated session.
 */
export interface ProfileDetails {
  bio_es: string;
  bio_en: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  skills: ProfileSkill[];
  location?: string | null;
  cohort?: string | null;
  clan?: string | null;
  recent_activity?: ProfileActivity[];
}

/**
 * Represents the technical profile returned by:
 * GET /api/v1/users/:id
 */
export interface UserProfile {
  id: string;
  full_name: string;
  role: UserRole;
  bio_es: string;
  bio_en: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  avatar_url: string | null;
  skills: ProfileSkill[];
  email?: string | null;
  location?: string | null;
  cohort?: string | null;
  clan?: string | null;
  recent_activity?: ProfileActivity[];
}

/**
 * Represents the data that the authenticated user can update through:
 * PATCH /api/v1/users/me
 */
export interface UpdateMyProfilePayload {
  bio_es?: string;
  bio_en?: string | null;
  github_url?: string | null;
  linkedin_url?: string | null;
  avatar_url?: string | null;
  skills?: ProfileSkill[];
}
