import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth.store';
import { getProjectMeetingRoom } from '../services/meeting.service';

export const projectMeetingKeys = {
  detail: (projectId: string) => ['projects', projectId, 'meeting'] as const,
};

export function useProjectMeetingQuery(projectId: string) {
  const accessToken = useAuthStore((s) => s.accessToken);

  return useQuery({
    queryKey: projectMeetingKeys.detail(projectId),
    queryFn: () => getProjectMeetingRoom(projectId),
    enabled: Boolean(accessToken && projectId),
    retry: false,
    staleTime: 60_000,
  });
}
