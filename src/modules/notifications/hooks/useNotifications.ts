import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth.store';
import {
  listNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '../services/notifications.service';
import type {
  ListNotificationsParams,
  NotificationsListResponse,
} from '../types/notifications.types';

export const notificationKeys = {
  all: ['notifications'] as const,
  list: (params: ListNotificationsParams = {}) =>
    ['notifications', params] as const,
};

export function useNotificationsQuery(params: ListNotificationsParams = {}) {
  const accessToken = useAuthStore((s) => s.accessToken);

  return useQuery({
    queryKey: notificationKeys.list(params),
    queryFn: () => listNotifications(params),
    enabled: Boolean(accessToken),
    staleTime: 30_000,
  });
}

export function useMarkNotificationReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: string) => markNotificationAsRead(notificationId),
    onSuccess: (updated) => {
      queryClient.setQueriesData<NotificationsListResponse>(
        { queryKey: notificationKeys.all },
        (current) => {
          if (!current) return current;

          const existing = current.items.find((item) => item.id === updated.id);
          const wasUnread = existing ? !existing.isRead : false;

          return {
            items: current.items.map((item) =>
              item.id === updated.id ? { ...item, isRead: true } : item,
            ),
            unreadCount: wasUnread
              ? Math.max(0, current.unreadCount - 1)
              : current.unreadCount,
          };
        },
      );

      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}

export function useMarkAllNotificationsReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: () => {
      queryClient.setQueriesData<NotificationsListResponse>(
        { queryKey: notificationKeys.all },
        (current) => {
          if (!current) return current;
          return {
            items: current.items.map((item) => ({ ...item, isRead: true })),
            unreadCount: 0,
          };
        },
      );

      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}
