import { useEffect, useRef, useState } from 'react';
import { MessageSquarePlus, Search, X } from 'lucide-react';
import { Avatar, Badge, Button, Skeleton } from '@/components/ui';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { useExploreUsersForChatQuery } from '../hooks/useChat';
import type { ExploreCoderCandidate } from '../types/chat.types';

interface NewDirectChatDialogProps {
  isOpen: boolean;
  currentUserId: string;
  isCreating: boolean;
  onClose: () => void;
  onSelectUser: (userId: string) => void;
}

export function NewDirectChatDialog({
  isOpen,
  currentUserId,
  isCreating,
  onClose,
  onSelectUser,
}: NewDirectChatDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const { data: users = [], isLoading } = useExploreUsersForChatQuery(
    debouncedSearch,
    isOpen,
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const candidates = users.filter((u) => u.id !== currentUserId);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Nuevo chat 1 a 1"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-subtle bg-surface p-0 text-fg shadow-2xl backdrop:bg-black/50"
    >
      <div className="flex items-center justify-between border-b border-subtle px-5 py-4">
        <div className="flex items-center gap-2">
          <MessageSquarePlus
            className="h-4 w-4 text-riwi-primary"
            aria-hidden="true"
          />
          <h2 className="text-sm font-bold text-fg">Iniciar chat 1 a 1</h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar diálogo"
          className="rounded-lg p-1.5 text-fg-secondary transition hover:bg-muted hover:text-fg"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-4 p-5">
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-fg-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar compañero o Team Leader..."
            className="h-10 w-full rounded-xl border border-subtle bg-app pr-3 pl-10 text-sm text-fg placeholder:text-fg-muted focus:border-riwi-primary focus:bg-surface focus:outline-none"
          />
        </div>

        <div className="max-h-72 space-y-1.5 overflow-y-auto">
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : candidates.length === 0 ? (
            <p className="py-6 text-center text-xs text-fg-muted">
              No encontramos usuarios disponibles en tu cohorte con ese filtro.
            </p>
          ) : (
            candidates.map((candidate: ExploreCoderCandidate) => (
              <div
                key={candidate.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-subtle bg-muted/30 px-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Avatar
                    src={candidate.avatarUrl}
                    name={candidate.fullName}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-fg">
                      {candidate.fullName}
                    </p>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="default" className="px-1.5 py-0 text-[10px]">
                        {candidate.role}
                      </Badge>
                      {candidate.academicGroupName ? (
                        <span className="truncate text-[11px] text-fg-muted">
                          {candidate.academicGroupName}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isCreating}
                  onClick={() => onSelectUser(candidate.id)}
                >
                  Chatear
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </dialog>
  );
}
