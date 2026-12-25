import { useState } from 'react';
import { UserX } from 'lucide-react';
import { Badge, Button, Card, EmptyState, ErrorState, Skeleton } from '@/components/ui';
import { useAuthStore } from '@/store/auth.store';
import { useLifecycleUsers } from '../hooks/useLifecycle';
import type { LifecycleUser } from '../types/lifecycle.types';
import { EMPTY_USER_FILTERS, filterUsers } from '../utils/filter-users';
import { isOwnAccount } from '../utils/is-own-account';
import { DeactivateUserDialog } from './DeactivateUserDialog';
import { UserFiltersBar } from './UserFiltersBar';
import { UserStatusBadge } from './UserStatusBadge';

/** User list with individual deactivation (HU-12). */
export function UserLifecycleList() {
  const currentUser = useAuthStore((s) => s.user);
  const users = useLifecycleUsers();
  const [selected, setSelected] = useState<LifecycleUser | null>(null);
  const [filters, setFilters] = useState(EMPTY_USER_FILTERS);
  const visibleUsers = filterUsers(users.data ?? [], filters);

  return (
    <Card className="mt-4">
      <h2 className="text-base font-bold text-fg">Usuarios registrados</h2>

      {users.isPending ? (
        <div className="mt-3 space-y-2">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : null}

      {users.isError ? (
        <ErrorState
          className="mt-3"
          title="No fue posible cargar los usuarios"
          onRetry={() => void users.refetch()}
        />
      ) : null}

      {users.data?.length === 0 ? (
        <EmptyState className="mt-3" title="No hay usuarios registrados" />
      ) : null}

      {users.data && users.data.length > 0 ? (
        <div className="mt-3 space-y-2">
          <UserFiltersBar filters={filters} onChange={setFilters} />
          <p role="status" className="text-xs text-fg-muted">
            Mostrando {visibleUsers.length} de {users.data.length} usuarios
          </p>
        </div>
      ) : null}

      {users.data && users.data.length > 0 && visibleUsers.length === 0 ? (
        <EmptyState
          className="mt-3"
          title="Ningún usuario coincide con los filtros"
          action={
            <Button
              variant="outline"
              size="sm"
              className="cursor-pointer"
              onClick={() => setFilters(EMPTY_USER_FILTERS)}
            >
              Limpiar filtros
            </Button>
          }
        />
      ) : null}

      {visibleUsers.length > 0 ? (
        <ul className="mt-2 divide-y divide-subtle">
          {visibleUsers.map((user) => (
            <li
              key={user.id}
              className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold break-words text-fg">{user.fullName}</p>
                <p className="text-xs break-all text-fg-muted">{user.email}</p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Badge variant="primary">{user.role}</Badge>
                <UserStatusBadge status={user.status} />
                {user.status === 'ACTIVE' && !isOwnAccount(user, currentUser) ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="ml-auto cursor-pointer text-status-danger!"
                    leftIcon={<UserX className="h-3.5 w-3.5" aria-hidden="true" />}
                    aria-label={`Desactivar a ${user.fullName}`}
                    onClick={() => setSelected(user)}
                  >
                    Desactivar
                  </Button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <DeactivateUserDialog user={selected} onClose={() => setSelected(null)} />
    </Card>
  );
}
