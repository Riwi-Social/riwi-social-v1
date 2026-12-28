import { FolderKanban, MessageSquarePlus, Users } from 'lucide-react';
import { Avatar, Badge, Button, Skeleton } from '@/components/ui';
import type { ConversationSummary } from '../types/chat.types';

interface ConversationSidebarProps {
  conversations: ConversationSummary[];
  activeConversationId: string | null;
  currentUserId: string;
  isLoading: boolean;
  isGraduate: boolean;
  onSelectConversation: (conversationId: string) => void;
  onOpenNewChat: () => void;
}

function getConversationDisplay(
  conversation: ConversationSummary,
  currentUserId: string,
): { title: string; avatarUrl: string | null; subtitle: string } {
  if (conversation.type === 'PROJECT') {
    return {
      title: conversation.title || 'Canal de Proyecto',
      avatarUrl: null,
      subtitle:
        conversation.lastMessage?.content ?? 'Canal grupal del proyecto',
    };
  }

  const peer =
    conversation.participants.find((p) => p.id !== currentUserId) ??
    conversation.participants[0];

  return {
    title: conversation.title || peer?.fullName || 'Chat directo',
    avatarUrl: peer?.avatarUrl ?? null,
    subtitle: conversation.lastMessage?.content ?? 'Conversación 1 a 1',
  };
}

export function ConversationSidebar({
  conversations,
  activeConversationId,
  currentUserId,
  isLoading,
  isGraduate,
  onSelectConversation,
  onOpenNewChat,
}: ConversationSidebarProps) {
  return (
    <div className="flex h-full flex-col border-b border-subtle lg:border-r lg:border-b-0">
      <div className="flex items-center justify-between gap-2 border-b border-subtle p-4">
        <div>
          <h1 className="text-base font-bold text-fg">Mensajes</h1>
          <p className="text-xs text-fg-muted">1 a 1 y canales de proyecto</p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={isGraduate}
          title={
            isGraduate
              ? 'Los egresados solo pueden responder en hilos existentes (RN-12)'
              : 'Iniciar chat 1 a 1'
          }
          onClick={onOpenNewChat}
          className="gap-1.5"
        >
          <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
          <span>Nuevo</span>
        </Button>
      </div>

      {isGraduate ? (
        <div className="border-b border-subtle bg-status-info-soft px-4 py-2.5 text-xs text-status-info">
          Como egresado, puedes responder en tus conversaciones existentes; solo
          coders activos inician chats 1 a 1 (RN-12).
        </div>
      ) : null}

      <div className="flex-1 space-y-1 overflow-y-auto p-2">
        {isLoading ? (
          <div className="space-y-2 p-2">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : conversations.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <Users
              className="mx-auto h-6 w-6 text-fg-muted"
              aria-hidden="true"
            />
            <p className="mt-2 text-xs font-semibold text-fg">
              Aún no tienes conversaciones
            </p>
            <p className="mt-1 text-xs text-fg-muted">
              {isGraduate
                ? 'Aquí aparecerán los mensajes que recibas de la comunidad.'
                : 'Inicia un chat directo o postúlate a un proyecto para desbloquear su canal grupal.'}
            </p>
          </div>
        ) : (
          conversations.map((conversation) => {
            const isActive = conversation.id === activeConversationId;
            const display = getConversationDisplay(conversation, currentUserId);

            return (
              <button
                key={conversation.id}
                type="button"
                onClick={() => onSelectConversation(conversation.id)}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                  isActive
                    ? 'bg-riwi-soft text-fg'
                    : 'text-fg-secondary hover:bg-muted hover:text-fg'
                }`}
              >
                {conversation.type === 'PROJECT' ? (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-riwi-primary/15 text-riwi-primary">
                    <FolderKanban className="h-5 w-5" aria-hidden="true" />
                  </div>
                ) : (
                  <Avatar
                    src={display.avatarUrl}
                    name={display.title}
                    size="md"
                  />
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-bold text-fg">
                      {display.title}
                    </p>
                    {conversation.type === 'PROJECT' ? (
                      <Badge variant="primary" className="px-1.5 py-0 text-[10px]">
                        PI
                      </Badge>
                    ) : null}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-fg-muted">
                    {display.subtitle}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
