import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSocketContext } from '@/services/websocket/socket-context';
import { useUiStore } from '@/store/ui.store';
import { notificationKeys } from './useNotifications';
import type {
  NewNotificationEvent,
  NotificationsListResponse,
} from '../types/notifications.types';

/**
 * Subscribes to real-time NEW_NOTIFICATION events over the shared SocketProvider
 * instance and recovers missed notifications on socket reconnect.
 */
export function useNotificationsSocket() {
  const { socket } = useSocketContext();
  const queryClient = useQueryClient();
  const showToast = useUiStore((s) => s.showToast);

  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = (payload: NewNotificationEvent) => {
      const existingQueries = queryClient.getQueriesData<NotificationsListResponse>({
        queryKey: notificationKeys.all,
      });

      const alreadyCached = existingQueries.some(([, data]) =>
        data?.items.some((item) => item.id === payload.id),
      );

      if (alreadyCached) {
        return;
      }

      if (existingQueries.some(([, data]) => Boolean(data))) {
        queryClient.setQueriesData<NotificationsListResponse>(
          { queryKey: notificationKeys.all },
          (current) => {
            if (!current) return current;
            return {
              items: [{ ...payload, isRead: false }, ...current.items],
              unreadCount: current.unreadCount + 1,
            };
          },
        );
      } else {
        void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      }

      showToast(payload.title, 'info');
    };

    const handleConnect = () => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    };

    socket.on('NEW_NOTIFICATION', handleNewNotification);
    socket.on('connect', handleConnect);

    return () => {
      socket.off('NEW_NOTIFICATION', handleNewNotification);
      socket.off('connect', handleConnect);
    };
  }, [socket, queryClient, showToast]);
}
