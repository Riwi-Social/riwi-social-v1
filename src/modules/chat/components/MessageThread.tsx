import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Clock,
  FolderKanban,
  RotateCcw,
  Send,
  Video,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { Avatar, Badge, Button, ErrorState, Skeleton } from '@/components/ui';
import type { ChatMessage, ConversationSummary } from '../types/chat.types';

interface MessageThreadProps {
  conversation: ConversationSummary;
  messages: ChatMessage[];
  currentUserId: string;
  isLoadingMessages: boolean;
  isMessagesError: boolean;
  isSocketConnected: boolean;
  onRetryLoadMessages: () => void;
  onSendMessage: (content: string) => boolean;
  onRetryMessage: (message: ChatMessage) => void;
  onBackMobile: () => void;
}

function formatMessageTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function MessageThread({
  conversation,
  messages,
  currentUserId,
  isLoadingMessages,
  isMessagesError,
  isSocketConnected,
  onRetryLoadMessages,
  onSendMessage,
  onRetryMessage,
  onBackMobile,
}: MessageThreadProps) {
  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, conversation.id]);

  const peer =
    conversation.type === 'DIRECT'
      ? (conversation.participants.find((p) => p.id !== currentUserId) ??
        conversation.participants[0])
      : null;

  const headerTitle =
    conversation.title ||
    peer?.fullName ||
    (conversation.type === 'PROJECT' ? 'Canal de Proyecto' : 'Chat directo');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(draft);
    setDraft('');
  };

  return (
    <div className="flex h-full min-h-[540px] flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-subtle px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onBackMobile}
            aria-label="Volver a conversaciones"
            className="rounded-xl p-1.5 text-fg-secondary transition hover:bg-muted hover:text-fg lg:hidden"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          {conversation.type === 'PROJECT' ? (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-riwi-primary/15 text-riwi-primary">
              <FolderKanban className="h-4 w-4" aria-hidden="true" />
            </div>
          ) : (
            <Avatar src={peer?.avatarUrl} name={headerTitle} size="sm" />
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-sm font-bold text-fg">
                {headerTitle}
              </h2>
              {conversation.type === 'PROJECT' ? (
                <Badge variant="primary">Proyecto</Badge>
              ) : null}
            </div>
            <p className="inline-flex items-center gap-1 text-[11px] text-fg-muted">
              {isSocketConnected ? (
                <>
                  <Wifi
                    className="h-3 w-3 text-status-success"
                    aria-hidden="true"
                  />
                  <span>Socket.IO conectado</span>
                </>
              ) : (
                <>
                  <WifiOff
                    className="h-3 w-3 text-fg-muted"
                    aria-hidden="true"
                  />
                  <span>Desconectado</span>
                </>
              )}
            </p>
          </div>
        </div>

        {conversation.type === 'PROJECT' && conversation.projectId ? (
          <Link to={`/projects/${conversation.projectId}/meeting`}>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="gap-1.5"
            >
              <Video className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sala Jitsi</span>
            </Button>
          </Link>
        ) : null}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {isLoadingMessages ? (
          <div className="space-y-3">
            <Skeleton className="h-12 w-2/3" />
            <Skeleton className="ml-auto h-12 w-1/2" />
            <Skeleton className="h-14 w-3/5" />
          </div>
        ) : isMessagesError ? (
          <ErrorState
            title="No pudimos cargar el historial"
            description="Verifica que el servicio de chat esté activo e intenta nuevamente."
            onRetry={onRetryLoadMessages}
          />
        ) : messages.length === 0 ? (
          <div className="flex h-full min-h-60 items-center justify-center text-center">
            <div className="max-w-xs space-y-1">
              <p className="text-sm font-semibold text-fg">
                Inicia la conversación
              </p>
              <p className="text-xs text-fg-muted">
                Los mensajes se entregan en tiempo real con idempotencia
                garantizada.
              </p>
            </div>
          </div>
        ) : (
          messages.map((message) => {
            const isOwn = message.sender.id === currentUserId;
            const status = message.deliveryStatus ?? 'sent';

            return (
              <div
                key={message.clientMessageId || message.id}
                className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
              >
                {!isOwn && conversation.type === 'PROJECT' ? (
                  <span className="mb-1 px-1 text-[11px] font-semibold text-fg-muted">
                    {message.sender.fullName}
                  </span>
                ) : null}

                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm shadow-2xs sm:max-w-[70%] ${
                    isOwn
                      ? 'rounded-br-md bg-riwi-primary text-white'
                      : 'rounded-bl-md border border-subtle bg-muted/60 text-fg'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">
                    {message.content}
                  </p>

                  <div
                    className={`mt-1 flex items-center justify-end gap-1.5 text-[10px] ${
                      isOwn ? 'text-white/80' : 'text-fg-muted'
                    }`}
                  >
                    <span>{formatMessageTime(message.createdAt)}</span>
                    {isOwn && status === 'sending' ? (
                      <span className="inline-flex items-center gap-0.5">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        <span>Enviando</span>
                      </span>
                    ) : null}
                    {isOwn && status === 'sent' ? (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    ) : null}
                    {isOwn && status === 'failed' ? (
                      <button
                        type="button"
                        onClick={() => onRetryMessage(message)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded bg-white/20 px-1.5 py-0.5 font-semibold text-white hover:bg-white/30"
                      >
                        <AlertCircle className="h-3 w-3" aria-hidden="true" />
                        <span>Reintentar</span>
                        <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-subtle bg-surface p-3"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Escribe un mensaje..."
          aria-label="Escribir mensaje"
          className="h-10 flex-1 rounded-xl border border-subtle bg-app px-3.5 text-sm text-fg placeholder:text-fg-muted focus:border-riwi-primary focus:bg-surface focus:outline-none"
        />
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={!draft.trim()}
          aria-label="Enviar mensaje"
          className="gap-1.5"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Enviar</span>
        </Button>
      </form>
    </div>
  );
}
