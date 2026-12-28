import { apiClient } from '@/services/api/api-client';
import type { ProjectMeetingInfo } from '../types/meeting.types';

export async function getProjectMeetingRoom(
  projectId: string,
): Promise<ProjectMeetingInfo> {
  return apiClient.get<ProjectMeetingInfo>(
    `/projects/${encodeURIComponent(projectId)}/meeting`,
  );
}
