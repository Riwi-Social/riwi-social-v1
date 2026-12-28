export interface NotificationItem {
  id: string;
  title: string;
  content: string;
  linkUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationsListResponse {
  items: NotificationItem[];
  unreadCount: number;
}

export interface MarkAllReadResponse {
  updatedCount: number;
}

export interface ListNotificationsParams {
  unreadOnly?: boolean;
  limit?: number;
}

export interface NewNotificationEvent {
  id: string;
  title: string;
  content: string;
  linkUrl: string | null;
  createdAt: string;
}
