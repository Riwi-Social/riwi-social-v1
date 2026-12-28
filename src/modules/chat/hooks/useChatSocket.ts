import { useCallback, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSocketContext } from '@/services/websocket/socket-context';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import { chatKeys } from './useChat';
import type {
  ChatMessage,
  ConversationSummary,
  MessagesPageResponse,
  NewMessageSocketEvent,
  SocketErrorEvent,
} from '../types/chat.types';

/**
 * Manages Socket.IO room subscription (`join_conversation`), idempotent optimistic
 * messaging (`clientMessageId`), `NEW_MESSAGE` reconciliation, and reconnect refetch (HU-23).
 */
export function useChatSocket(activeConversationId: string | null) {
  const { socket, isConnected } = useSocketContext();
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((s) => s.user);
  const showToast = useUiStore((s) => s.showToast);

  useEffect(() => {
    if (!socket) return;

    if (activeConversationId) {
      socket.emit('join_conversation', { conversationId: activeConversationId });
    }

    const handleNewMessage = (payload: NewMessageSocketEvent) => {
      const incomingMessage: ChatMessage = {
        id: payload.id,
        conversationId: payload.conversationId,
        clientMessageId: payload.clientMessageId,
        sender: payload.sender,
        content: payload.content,
        createdAt: payload.createdAt,
        deliveryStatus: 'sent',
      };

      queryClient.setQueryData<MessagesPageResponse>(
        chatKeys.messages(payload.conversationId),
        (current) => {
          if (!current) {
            return { items: [incomingMessage], nextCursor: null };
          }

          const optimisticIndex = current.items.findIndex(
            (msg) =>
              msg.clientMessageId === payload.clientMessageId ||
              msg.id === payload.id,
          );

          if (optimisticIndex >= 0) {
            const nextItems = [...current.items];
            nextItems[optimisticIndex] = incomingMessage;
            return { ...current, items: nextItems };
          }

          return {
            ...current,
            items: [...current.items, incomingMessage],
          };
        },
      );

      let foundInList = false;
      queryClient.setQueryData<ConversationSummary[]>(
        chatKeys.conversations(),
        (current) => {
          if (!current) return current;
          const match = current.find((c) => c.id === payload.conversationId);
          if (!match) return current;
          foundInList = true;
          const updated: ConversationSummary = {
            ...match,
            lastMessage: incomingMessage,
          };
          return [
            updated,
            ...current.filter((c) => c.id !== payload.conversationId),
          ];
        },
      );

      if (!foundInList) {
        void queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
      }
    };

    const handleSocketError = (error: SocketErrorEvent) => {
      showToast(error.message || 'Error en la conexión de chat.', 'error');

      if (!activeConversationId) return;
      queryClient.setQueryData<MessagesPageResponse>(
        chatKeys.messages(activeConversationId),
        (current) => {
          if (!current) return current;
          return {
            ...current,
            items: current.items.map((msg) =>
              msg.deliveryStatus === 'sending'
                ? { ...msg, deliveryStatus: 'failed' }
                : msg,
            ),
          };
        },
      );
    };

    const handleReconnect = () => {
      if (activeConversationId) {
        socket.emit('join_conversation', {
          conversationId: activeConversationId,
        });
        void queryClient.invalidateQueries({
          queryKey: chatKeys.messages(activeConversationId),
        });
      }
      void queryClient.invalidateQueries({
        queryKey: chatKeys.conversations(),
      });
    };

    socket.on('NEW_MESSAGE', handleNewMessage);
    socket.on('SOCKET_ERROR', handleSocketError);
    socket.on('connect', handleReconnect);

    return () => {
      socket.off('NEW_MESSAGE', handleNewMessage);
      socket.off('SOCKET_ERROR', handleSocketError);
      socket.off('connect', handleReconnect);
    };
  }, [socket, activeConversationId, queryClient, showToast]);

  const sendMessage = useCallback(
    (rawContent: string): boolean => {
      const content = rawContent.trim();
      if (!content || !activeConversationId || !currentUser) {
        return false;
      }

      const clientMessageId = crypto.randomUUID();
      const optimisticStatus = socket && isConnected ? 'sending' : 'failed';

      const optimisticMessage: ChatMessage = {
        id: `optimistic-${clientMessageId}`,
        conversationId: activeConversationId,
        clientMessageId,
        sender: {
          id: currentUser.id,
          fullName: currentUser.fullName,
          avatarUrl: currentUser.avatarUrl,
          role: currentUser.role,
        },
        content,
        createdAt: new Date().toISOString(),
        deliveryStatus: optimisticStatus,
      };

      queryClient.setQueryData<MessagesPageResponse>(
        chatKeys.messages(activeConversationId),
        (current) => {
          if (!current) {
            return { items: [optimisticMessage], nextCursor: null };
          }
          return {
            ...current,
            items: [...current.items, optimisticMessage],
          };
        },
      );

      if (!socket || !isConnected) {
        showToast(
          'Sin conexión WebSocket activa. Reintenta cuando se restablezca.',
          'warning',
        );
        return false;
      }

      socket.emit('send_message', {
        conversationId: activeConversationId,
        clientMessageId,
        content,
      });
      return true;
    },
    [activeConversationId, currentUser, isConnected, queryClient, showToast, socket],
  );

  const retryMessage = useCallback(
    (message: ChatMessage) => {
      if (!socket || !isConnected) {
        showToast('Aún sin conexión WebSocket para reenviar el mensaje.', 'warning');
        return;
      }

      queryClient.setQueryData<MessagesPageResponse>(
        chatKeys.messages(message.conversationId),
        (current) => {
          if (!current) return current;
          return {
            ...current,
            items: current.items.map((item) =>
              item.clientMessageId === message.clientMessageId
                ? { ...item, deliveryStatus: 'sending' }
                : item,
            ),
          };
        },
      );

      socket.emit('send_message', {
        conversationId: message.conversationId,
        clientMessageId: message.clientMessageId,
        content: message.content,
      });
    },
    [isConnected, queryClient, showToast, socket],
  );

  return {
    isConnected,
    sendMessage,
    retryMessage,
  };
}
