import { apiClient } from '@/services/api/api-client';
import type { PresignedUrlRequest, PresignedUrlResponse } from '@/shared/types/api.types';

export const storageService = {
  getPresignedUrl: (payload: PresignedUrlRequest) =>
    apiClient.post<PresignedUrlResponse>('/storage/presigned-url', payload),
};
