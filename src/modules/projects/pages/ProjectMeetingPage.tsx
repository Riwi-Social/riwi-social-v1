import { useParams } from 'react-router-dom';
import { Card } from '@/components/ui';
import { ProjectMeetingRoom } from '../components/ProjectMeetingRoom';

export function ProjectMeetingPage() {
  const { projectId = '' } = useParams<{ projectId: string }>();

  if (!projectId) {
    return (
      <Card>
        <p className="text-sm text-fg-secondary">
          Selecciona un proyecto válido para abrir la sala de videollamada.
        </p>
      </Card>
    );
  }

  return <ProjectMeetingRoom projectId={projectId} />;
}
