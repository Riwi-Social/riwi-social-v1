import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth.store';
import {
  createDirectConversation,
  listConversationMessages,
  listConversations,
  searchCohortUsersForChat,
} from '../services/chat.service';
import type { ConversationSummary } from '../types/chat.types';

export const chatKeys = {
  all: ['chat'] as const,
  conversations: () => ['chat', 'conversations'] as const,
  messages: (conversationId: string) =>
    ['chat', 'messages', conversationId] as const,
  exploreUsers: (query: string) => ['chat', 'exploreUsers', query] as const,
};

export function useConversationsQuery() {
  const accessToken = useAuthStore((s) => s.accessToken);

  return useQuery({
    queryKey: chatKeys.conversations(),
    queryFn: listConversations,
    enabled: Boolean(accessToken),
    staleTime: 20_000,
  });
}

export function useConversationMessagesQuery(conversationId: string | null) {
  const accessToken = useAuthStore((s) => s.accessToken);

  return useQuery({
    queryKey: chatKeys.messages(conversationId ?? ''),
    queryFn: () => listConversationMessages(conversationId!),
    enabled: Boolean(accessToken && conversationId),
    staleTime: 10_000,
  });
}

export function useExploreUsersForChatQuery(
  searchQuery: string,
  enabled: boolean,
) {
  const accessToken = useAuthStore((s) => s.accessToken);

  return useQuery({
    queryKey: chatKeys.exploreUsers(searchQuery),
    queryFn: () => searchCohortUsersForChat(searchQuery),
    enabled: Boolean(accessToken && enabled),
    staleTime: 30_000,
  });
}

export function useCreateDirectConversationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (targetUserId: string) => createDirectConversation(targetUserId),
    onSuccess: (conversation) => {
      queryClient.setQueryData<ConversationSummary[]>(
        chatKeys.conversations(),
        (current) => {
          if (!current) return [conversation];
          const exists = current.some((c) => c.id === conversation.id);
          if (exists) return current;
          return [conversation, ...current];
        },
      );
      void queryClient.invalidateQueries({ queryKey: chatKeys.conversations() });
    },
  });
}
