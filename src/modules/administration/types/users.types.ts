import type { Role, TlArea, UserStatus } from '@/shared/types/api.types';

/** Roles offered by the individual registration form. */
export type ProvisionableRole = Extract<Role, 'CODER' | 'TL' | 'ADMIN'>;

/** Body of POST /users. */
export interface CreateUserPayload {
  fullName: string;
  email: string;
  role: ProvisionableRole;
  documentNumber: string;
  tlArea?: TlArea;
  academicGroupId?: string;
}

export interface ProvisionedUser {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  tlArea: TlArea | null;
  status: UserStatus;
  academicGroupId: string | null;
}

/** 201 response of POST /users. */
export interface CreateUserResponse extends ProvisionedUser {
  createdAt: string;
}

/** 201 response of POST /users/bulk-upload. */
export interface BulkUploadResponse {
  createdCount: number;
  users: ProvisionedUser[];
}

export type BulkUploadErrorField =
  | 'fullName'
  | 'email'
  | 'role'
  | 'documentNumber'
  | 'tlArea'
  | 'academicGroupId'
  | 'csv';

export interface BulkUploadRowError {
  row: number;
  field: BulkUploadErrorField;
  value: string;
  reason: string;
}

/** 422 body of POST /users/bulk-upload (no user is created). */
export interface BulkUploadFailureResponse {
  message: string;
  errors: BulkUploadRowError[];
}
