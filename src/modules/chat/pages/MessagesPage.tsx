import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import { Card, ErrorState } from '@/components/ui';
import { useAuthStore } from '@/store/auth.store';
import { ConversationSidebar } from '../components/ConversationSidebar';
import { MessageThread } from '../components/MessageThread';
import { NewDirectChatDialog } from '../components/NewDirectChatDialog';
import {
  useConversationMessagesQuery,
  useConversationsQuery,
  useCreateDirectConversationMutation,
} from '../hooks/useChat';
import { useChatSocket } from '../hooks/useChatSocket';

export function MessagesPage() {
  const { conversationId: routeConversationId } = useParams<{
    conversationId?: string;
  }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [selectedId, setSelectedId] = useState<string | null>(
    routeConversationId ?? null,
  );
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);

  useEffect(() => {
    if (routeConversationId) {
      setSelectedId(routeConversationId);
    }
  }, [routeConversationId]);

  const {
    data: conversations = [],
    isLoading: isLoadingConversations,
    isError: isConversationsError,
    refetch: refetchConversations,
  } = useConversationsQuery();

  const activeConversationId =
    selectedId ?? conversations[0]?.id ?? null;
  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) ?? null;

  const {
    data: messagesPage,
    isLoading: isLoadingMessages,
    isError: isMessagesError,
    refetch: refetchMessages,
  } = useConversationMessagesQuery(activeConversationId);

  const createDirectChat = useCreateDirectConversationMutation();
  const { isConnected, sendMessage, retryMessage } = useChatSocket(
    activeConversationId,
  );

  const isGraduate = user?.role === 'GRADUATE';

  const handleSelectConversation = (conversationId: string) => {
    setSelectedId(conversationId);
    navigate(`/messages/${conversationId}`);
  };

  const handleCreateDirectChat = async (targetUserId: string) => {
    try {
      const created = await createDirectChat.mutateAsync(targetUserId);
      setIsNewChatOpen(false);
      handleSelectConversation(created.id);
    } catch {
      // api-client surfaces 403/error feedback via ToastBanner
    }
  };

  if (isConversationsError) {
    return (
      <ErrorState
        title="No pudimos cargar tus conversaciones"
        description="Verifica que el backend de comunicación esté disponible e intenta nuevamente."
        onRetry={() => {
          void refetchConversations();
        }}
      />
    );
  }

  const showMobileThread = Boolean(routeConversationId && activeConversation);

  return (
    <>
      <Card padding="none" className="overflow-hidden">
        <div className="grid min-h-[580px] grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]">
          <div className={showMobileThread ? 'hidden lg:block' : 'block'}>
            <ConversationSidebar
              conversations={conversations}
              activeConversationId={activeConversationId}
              currentUserId={user?.id ?? ''}
              isLoading={isLoadingConversations}
              isGraduate={isGraduate}
              onSelectConversation={handleSelectConversation}
              onOpenNewChat={() => setIsNewChatOpen(true)}
            />
          </div>

          <div className={showMobileThread ? 'block' : 'hidden lg:block'}>
            {activeConversation ? (
              <MessageThread
                conversation={activeConversation}
                messages={messagesPage?.items ?? []}
                currentUserId={user?.id ?? ''}
                isLoadingMessages={isLoadingMessages}
                isMessagesError={isMessagesError}
                isSocketConnected={isConnected}
                onRetryLoadMessages={() => {
                  void refetchMessages();
                }}
                onSendMessage={sendMessage}
                onRetryMessage={retryMessage}
                onBackMobile={() => {
                  setSelectedId(null);
                  navigate('/messages');
                }}
              />
            ) : (
              <div className="flex h-full min-h-[540px] items-center justify-center p-6 text-center">
                <div className="max-w-xs space-y-2">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-riwi-soft text-riwi-primary">
                    <MessageSquare className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h2 className="text-sm font-bold text-fg">
                    Selecciona una conversación
                  </h2>
                  <p className="text-xs text-fg-muted">
                    Elige un chat existente o inicia una conversación 1 a 1 con
                    un compañero de tu cohorte.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      {!isGraduate ? (
        <NewDirectChatDialog
          isOpen={isNewChatOpen}
          currentUserId={user?.id ?? ''}
          isCreating={createDirectChat.isPending}
          onClose={() => setIsNewChatOpen(false)}
          onSelectUser={(targetUserId) => {
            void handleCreateDirectChat(targetUserId);
          }}
        />
      ) : null}
    </>
  );
}
