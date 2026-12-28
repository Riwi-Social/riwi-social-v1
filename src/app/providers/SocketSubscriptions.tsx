import { useNotificationsSocket } from '@/modules/notifications/hooks/useNotificationsSocket';

export function SocketSubscriptions() {
  useNotificationsSocket();
  return null;
}
