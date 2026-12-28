import { apiClient } from '@/services/api/api-client';
import type {
  BulkUploadResponse,
  CreateUserPayload,
  CreateUserResponse,
} from '../types/users.types';

export const usersService = {
  createUser: ({ tlArea, academicGroupId, ...payload }: CreateUserPayload) => {
    const groupId = academicGroupId?.trim();

    // The backend rejects empty optional values, so they are omitted entirely.
    return apiClient.post<CreateUserResponse>('/users', {
      ...payload,
      ...(payload.role === 'TL' && tlArea ? { tlArea } : {}),
      ...(groupId ? { academicGroupId: groupId } : {}),
    });
  },

  bulkUpload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post<BulkUploadResponse>('/users/bulk-upload', formData);
  },
};
