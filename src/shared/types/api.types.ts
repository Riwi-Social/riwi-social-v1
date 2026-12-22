export type Role = 'CODER' | 'GRADUATE' | 'TL' | 'ADMIN';
export type TlArea = 'DEV' | 'HSE' | 'ENGLISH';
export type UserStatus = 'ACTIVE' | 'INACTIVE';

export type CohortPhase = 'BASIC' | 'ADVANCED' | 'GRADUATED';
export type CohortStatus = 'ACTIVE' | 'FINISHED';
export type AcademicGroupType = 'CLAN' | 'ROUTE';

export type PostScope = 'GENERAL' | 'GROUP';
export type PostStatus = 'PUBLISHED' | 'UNDER_REVIEW' | 'REPORTED' | 'DELETED';

export type ProjectType = 'INTEGRATIVE' | 'GENERAL';
export type ProjectVisibility = 'COHORT_PUBLIC' | 'GROUP_ONLY';
export type ProjectStatus = 'RECRUITING' | 'IN_PROGRESS' | 'COMPLETED';
export type ProjectRole = 'LEADER' | 'DEVELOPER';
export type ProjectMemberStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'RELEASED';

export type ConversationType = 'DIRECT' | 'PROJECT';
export type PermissionStatus = 'ACTIVE' | 'EXPIRED' | 'REVOKED';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  tlArea: TlArea | null;
  status: UserStatus;
  cohortId: string | null;
  academicGroupId: string | null;
  avatarUrl: string | null;
  mustChangePassword?: boolean;
}

export interface ApiErrorPayload {
  statusCode: number;
  message: string | string[];
  error?: string;
}

/** Offset pagination envelope returned by paginated REST endpoints. */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export type StorageUploadContext = 'avatar' | 'post';
export type AllowedImageMimeType = 'image/jpeg' | 'image/png' | 'image/webp';

export interface PresignedUrlRequest {
  fileName: string;
  mimeType: AllowedImageMimeType;
  fileSize: number;
  context?: StorageUploadContext;
}

export interface PresignedUrlResponse {
  uploadUrl: string;
  method: 'PUT';
  key: string;
  optimizedKey: string;
  optimizedUrl: string | null;
  expiresIn: number;
  maxFileSizeBytes: number;
}
