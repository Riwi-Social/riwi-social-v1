import { apiClient } from '@/services/api/api-client';
import type {
  ChatMessage,
  ConversationSummary,
  ExploreCoderCandidate,
  MessagesPageResponse,
} from '../types/chat.types';

function normalizeConversations(raw: unknown): ConversationSummary[] {
  if (Array.isArray(raw)) {
    return raw as ConversationSummary[];
  }
  if (raw && typeof raw === 'object' && 'items' in raw) {
    const items = (raw as { items?: unknown }).items;
    if (Array.isArray(items)) return items as ConversationSummary[];
  }
  return [];
}

function normalizeMessagesPage(raw: unknown): MessagesPageResponse {
  if (Array.isArray(raw)) {
    return { items: raw as ChatMessage[], nextCursor: null };
  }
  if (raw && typeof raw === 'object') {
    const record = raw as {
      items?: unknown;
      messages?: unknown;
      nextCursor?: string | null;
    };
    const list = Array.isArray(record.items)
      ? (record.items as ChatMessage[])
      : Array.isArray(record.messages)
        ? (record.messages as ChatMessage[])
        : [];
    return {
      items: list,
      nextCursor: record.nextCursor ?? null,
    };
  }
  return { items: [], nextCursor: null };
}

function normalizeExploreUsers(raw: unknown): ExploreCoderCandidate[] {
  if (Array.isArray(raw)) {
    return raw as ExploreCoderCandidate[];
  }
  if (raw && typeof raw === 'object' && 'items' in raw) {
    const items = (raw as { items?: unknown }).items;
    if (Array.isArray(items)) return items as ExploreCoderCandidate[];
  }
  return [];
}

export async function listConversations(): Promise<ConversationSummary[]> {
  const response = await apiClient.get<unknown>('/conversations');
  return normalizeConversations(response);
}

export async function createDirectConversation(
  targetUserId: string,
): Promise<ConversationSummary> {
  return apiClient.post<ConversationSummary>('/conversations/direct', {
    targetUserId,
  });
}

export async function listConversationMessages(
  conversationId: string,
  cursor?: string | null,
): Promise<MessagesPageResponse> {
  const search = new URLSearchParams();
  if (cursor) {
    search.set('cursor', cursor);
  }
  const qs = search.toString();
  const response = await apiClient.get<unknown>(
    qs
      ? `/conversations/${encodeURIComponent(conversationId)}/messages?${qs}`
      : `/conversations/${encodeURIComponent(conversationId)}/messages`,
  );
  return normalizeMessagesPage(response);
}

export async function searchCohortUsersForChat(
  query: string,
): Promise<ExploreCoderCandidate[]> {
  const search = new URLSearchParams();
  if (query.trim()) {
    search.set('search', query.trim());
  }
  const qs = search.toString();
  const response = await apiClient.get<unknown>(
    qs ? `/users/explore?${qs}` : '/users/explore',
  );
  return normalizeExploreUsers(response);
}
