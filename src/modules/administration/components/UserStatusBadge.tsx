import { Badge } from '@/components/ui';
import type { UserStatus } from '@/shared/types/api.types';

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return (
    <Badge variant={status === 'ACTIVE' ? 'success' : 'default'}>
      {status === 'ACTIVE' ? 'Activo' : 'Inactivo'}
    </Badge>
  );
}
