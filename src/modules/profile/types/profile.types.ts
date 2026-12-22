import type { Role } from '@/shared/types/api.types';

/**
 * Represents the available user roles in the platform.
 * Aliased from the shared API contract to avoid duplicating the union.
 */
export type UserRole = Role;

/**
 * Represents a technical skill associated with a user's profile.
 */
export interface ProfileSkill {
  id: string;
  name: string;
}

/**
 * Represents a recent activity entry shown in the profile timeline.
 * Not yet defined in contracts/api-and-events.md: only served by the dev mock.
 */
export interface ProfileActivity {
  id: string;
  text: string;
  timeEs: string;
  timeEn: string;
}

/**
 * Represents the technical profile returned by:
 * GET /api/v1/users/:id
 *
 * Fields marked optional are UI extras not yet specified by the contract.
 */
export interface UserProfile {
  id: string;
  fullName: string;
  role: UserRole;
  bioEs: string;
  bioEn: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  avatarUrl: string | null;
  skills: ProfileSkill[];
  email?: string | null;
  location?: string | null;
  cohort?: string | null;
  clan?: string | null;
  recentActivity?: ProfileActivity[];
}

/**
 * Represents the data that the authenticated user can update through:
 * PATCH /api/v1/users/me
 */
export interface UpdateMyProfilePayload {
  bioEs?: string;
  bioEn?: string | null;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  avatarUrl?: string | null;
  skillIds?: string[];
}
