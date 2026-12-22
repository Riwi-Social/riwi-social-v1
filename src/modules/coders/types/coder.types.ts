import type {
  AcademicGroupType,
  PaginatedResponse,
  Role,
} from '@/shared/types/api.types';

export interface CoderSkill {
  id: string;
  name: string;
}

export interface CoderAcademicGroup {
  id: string;
  name: string;
  type: AcademicGroupType;
}

/** Public directory card returned by GET /users/explore (HU-13). */
export interface ExploreCoder {
  id: string;
  fullName: string;
  role: Role;
  avatarUrl: string | null;
  bioEs: string | null;
  bioEn: string | null;
  academicGroup: CoderAcademicGroup;
  skills: CoderSkill[];
  githubUrl: string | null;
  linkedinUrl: string | null;
}

/** Free-text filters typed by the user (narrowing only, never widening the cohort). */
export interface CoderTextFilters {
  search: string;
  group: string;
  skill: string;
}

/**
 * Query sent to the directory. The cohort is intentionally absent: the backend
 * derives it from the authenticated session (RN-06).
 */
export interface ExploreCodersQuery extends CoderTextFilters {
  page: number;
  limit: number;
}

export type ExploreCodersResponse = PaginatedResponse<ExploreCoder>;
