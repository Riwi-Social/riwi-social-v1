import { apiClient } from '@/services/api/api-client';
import type {
  ListNotificationsParams,
  MarkAllReadResponse,
  NotificationItem,
  NotificationsListResponse,
} from '../types/notifications.types';

export async function listNotifications(
  params: ListNotificationsParams = {},
): Promise<NotificationsListResponse> {
  const search = new URLSearchParams();
  if (params.unreadOnly) {
    search.set('unreadOnly', 'true');
  }
  if (params.limit !== undefined) {
    search.set('limit', String(params.limit));
  }

  const query = search.toString();
  return apiClient.get<NotificationsListResponse>(
    query ? `/notifications?${query}` : '/notifications',
  );
}

export async function markNotificationAsRead(
  notificationId: string,
): Promise<NotificationItem> {
  return apiClient.patch<NotificationItem>(`/notifications/${notificationId}/read`);
}

export async function markAllNotificationsAsRead(): Promise<MarkAllReadResponse> {
  return apiClient.patch<MarkAllReadResponse>('/notifications/read-all');
}
