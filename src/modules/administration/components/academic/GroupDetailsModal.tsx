import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { Avatar, Badge, Button, Input, Modal, Skeleton } from '@/components/ui';
import type {
  AcademicGroupView,
  CoderRecord,
  TlAssignmentView,
} from '../../types/academic.types';
import { formatMemberCount, GROUP_TYPE_LABELS } from '../../utils/academic-format';
import { TlAssignmentList } from './TlAssignmentList';

interface GroupDetailsModalProps {
  /** Group to show; the modal is closed while `null`. */
  group: AcademicGroupView | null;
  cohortName: string;
  /** Coders (members) of this group. These are NOT the Team Leaders. */
  coders: readonly CoderRecord[];
  codersStatus: 'loading' | 'error' | 'ready';
  onRetryCoders: () => void;
  /** Team Leaders assigned to this group only. */
  assignments: readonly TlAssignmentView[];
  /** `true` for ADMIN: shows "Asignar Team Leader". */
  canManage: boolean;
  onClose: () => void;
  onAddAssignment: (group: AcademicGroupView) => void;
}

/**
 * "Ver grupo" / "Gestionar Team Leaders" dialog. The main content is the list of coders of the
 * classroom (searchable by name); Team Leaders are a secondary section. The contract only allows
 * adding assignments, so there are no remove or change actions.
 */
export function GroupDetailsModal({
  group,
  cohortName,
  coders,
  codersStatus,
  onRetryCoders,
  assignments,
  canManage,
  onClose,
  onAddAssignment,
}: GroupDetailsModalProps) {
  return (
    <Modal open={group !== null} onClose={onClose} title={group?.name ?? 'Grupo'} size="lg">
      {group ? (
        <GroupDetailsBody
          group={group}
          cohortName={cohortName}
          coders={coders}
          codersStatus={codersStatus}
          onRetryCoders={onRetryCoders}
          assignments={assignments}
          canManage={canManage}
          onAddAssignment={onAddAssignment}
        />
      ) : null}
    </Modal>
  );
}

function GroupDetailsBody({
  group,
  cohortName,
  coders,
  codersStatus,
  onRetryCoders,
  assignments,
  canManage,
  onAddAssignment,
}: Omit<GroupDetailsModalProps, 'group' | 'onClose'> & { group: AcademicGroupView }) {
  const [search, setSearch] = useState('');
  const term = search.trim().toLocaleLowerCase('es');
  const visibleCoders = term
    ? coders.filter((coder) => coder.fullName.toLocaleLowerCase('es').includes(term))
    : coders;

  return (
    <div>
      <p className="flex flex-wrap items-center gap-2 text-sm text-fg-secondary">
        <Badge variant={group.type === 'CLAN' ? 'primary' : 'default'}>
          {GROUP_TYPE_LABELS[group.type]}
        </Badge>
        <span>{[cohortName, group.specialty].filter(Boolean).join(' · ')}</span>
      </p>

      <div className="mt-6 flex items-center justify-between gap-3">
        <h3 className="text-base font-bold text-fg">Coders del grupo</h3>
        <Badge variant="primary">
          {formatMemberCount(codersStatus === 'ready' ? coders.length : group.coderCount)}
        </Badge>
      </div>

      <div className="mt-3">
        <Input
          type="search"
          aria-label="Buscar coder por nombre"
          placeholder="Buscar coder por nombre"
          leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="mt-3 max-h-72 overflow-y-auto rounded-xl border border-subtle">
        {codersStatus === 'loading' ? (
          <div role="status" aria-label="Cargando coders" className="space-y-3 p-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-56" />
                </div>
              </div>
            ))}
          </div>
        ) : codersStatus === 'error' ? (
          <div role="alert" className="flex flex-col items-center gap-3 p-6 text-center">
            <p className="text-sm text-fg-secondary">No pudimos cargar los coders del grupo.</p>
            <Button variant="outline" size="sm" onClick={onRetryCoders}>
              Reintentar
            </Button>
          </div>
        ) : coders.length === 0 ? (
          <p className="p-6 text-center text-sm text-fg-muted">Este grupo aún no tiene coders.</p>
        ) : visibleCoders.length === 0 ? (
          <p className="p-6 text-center text-sm text-fg-muted">
            Ningún coder coincide con «{search.trim()}».
          </p>
        ) : (
          <ul className="divide-y divide-subtle">
            {visibleCoders.map((coder) => (
              <li key={coder.id} className="flex items-center gap-3 px-4 py-3">
                <Avatar name={coder.fullName} src={coder.avatarUrl} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-fg">{coder.fullName}</p>
                  <p className="truncate text-sm text-fg-secondary">{coder.email}</p>
                </div>
                <Badge variant={coder.status === 'ACTIVE' ? 'success' : 'default'}>
                  {coder.status === 'ACTIVE' ? 'Activo' : 'Inactivo'}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </div>

      <section aria-labelledby="group-tls-heading" className="mt-6 border-t border-subtle pt-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 id="group-tls-heading" className="text-base font-bold text-fg">
            Team Leaders asignados
          </h3>
          {canManage ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onAddAssignment(group)}
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            >
              Asignar Team Leader
            </Button>
          ) : null}
        </div>
        <TlAssignmentList assignments={assignments} />
      </section>
    </div>
  );
}
