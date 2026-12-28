import type { ConversationType, Role } from '@/shared/types/api.types';

export type MessageDeliveryStatus = 'sending' | 'sent' | 'failed';

export interface ChatParticipant {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  role?: Role;
}

export interface ChatMessageSender {
  id: string;
  fullName: string;
  avatarUrl: string | null;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  clientMessageId: string;
  sender: ChatParticipant;
  content: string;
  createdAt: string;
  deliveryStatus?: MessageDeliveryStatus;
}

export interface ConversationSummary {
  id: string;
  type: ConversationType;
  title: string;
  projectId: string | null;
  meetingRoomUrl: string | null;
  participants: ChatParticipant[];
  lastMessage: ChatMessage | null;
  createdAt: string;
}

export interface MessagesPageResponse {
  items: ChatMessage[];
  nextCursor: string | null;
}

export interface NewMessageSocketEvent {
  id: string;
  conversationId: string;
  clientMessageId: string;
  sender: ChatMessageSender;
  content: string;
  createdAt: string;
}

export interface SocketErrorEvent {
  code: string;
  message: string;
}

export interface ExploreCoderCandidate {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  avatarUrl: string | null;
  academicGroupName?: string | null;
}
