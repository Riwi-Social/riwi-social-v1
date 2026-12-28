import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Bell,
  Check,
  CheckCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Skeleton,
} from '@/components/ui';
import { useSocketContext } from '@/services/websocket/socket-context';
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from '../hooks/useNotifications';
import type { NotificationItem } from '../types/notifications.types';
import {
  formatRelativeNotificationTime,
  isSafeInternalLink,
} from '../utils/format-relative-time';

type NotificationFilter = 'ALL' | 'UNREAD';

export function NotificationsPage() {
  const navigate = useNavigate();
  const { isConnected } = useSocketContext();
  const [filter, setFilter] = useState<NotificationFilter>('ALL');

  const { data, isLoading, isError, refetch, isFetching } =
    useNotificationsQuery({
      unreadOnly: filter === 'UNREAD',
      limit: 50,
    });

  const markRead = useMarkNotificationReadMutation();
  const markAllRead = useMarkAllNotificationsReadMutation();

  const items = data?.items ?? [];
  const unreadCount = data?.unreadCount ?? 0;

  const handleOpenNotification = (item: NotificationItem) => {
    if (!item.isRead) {
      markRead.mutate(item.id);
    }
    if (isSafeInternalLink(item.linkUrl)) {
      navigate(item.linkUrl);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-fg">
                Centro de notificaciones
              </h1>
              {unreadCount > 0 ? (
                <Badge variant="primary">{unreadCount} sin leer</Badge>
              ) : null}
            </div>
            <p className="text-sm text-fg-secondary">
              Alertas en tiempo real de comunicados oficiales, proyectos,
              moderación y mensajes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                isConnected
                  ? 'border-status-success/30 bg-status-success-soft text-status-success'
                  : 'border-subtle bg-muted text-fg-muted'
              }`}
            >
              {isConnected ? (
                <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isConnected ? 'Tiempo real activo' : 'Reconectando'}</span>
            </span>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={unreadCount === 0 || markAllRead.isPending}
              isLoading={markAllRead.isPending}
              onClick={() => markAllRead.mutate()}
              className="gap-1.5"
            >
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
              <span>Marcar todas como leídas</span>
            </Button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Filtrar notificaciones"
          className="mt-4 flex items-center gap-2 border-t border-subtle pt-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'ALL'}
            onClick={() => setFilter('ALL')}
            className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === 'ALL'
                ? 'bg-riwi-soft text-riwi-primary'
                : 'text-fg-secondary hover:bg-muted hover:text-fg'
            }`}
          >
            Todas
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={filter === 'UNREAD'}
            onClick={() => setFilter('UNREAD')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === 'UNREAD'
                ? 'bg-riwi-soft text-riwi-primary'
                : 'text-fg-secondary hover:bg-muted hover:text-fg'
            }`}
          >
            <span>Sin leer</span>
            {unreadCount > 0 ? (
              <span className="rounded-full bg-riwi-primary px-1.5 py-0.5 text-[10px] leading-none font-bold text-white">
                {unreadCount}
              </span>
            ) : null}
          </button>
        </div>
      </Card>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : isError ? (
        <ErrorState
          title="No pudimos cargar tus notificaciones"
          description="Verifica tu conexión e intenta sincronizar nuevamente."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-5 w-5" aria-hidden="true" />}
          title={
            filter === 'UNREAD'
              ? 'No tienes notificaciones sin leer'
              : 'Aún no tienes notificaciones'
          }
          description={
            filter === 'UNREAD'
              ? 'Todo tu historial ya fue revisado.'
              : 'Cuando recibas comunicados oficiales, alertas de equipo o novedades aparecerán aquí al instante.'
          }
          action={
            filter === 'UNREAD' ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setFilter('ALL')}
              >
                Ver todas las notificaciones
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-2.5" aria-busy={isFetching}>
          {items.map((item) => {
            const hasInternalLink = isSafeInternalLink(item.linkUrl);

            return (
              <Card
                key={item.id}
                padding="md"
                className={
                  !item.isRead
                    ? 'border-riwi-primary/35 bg-riwi-soft/20'
                    : undefined
                }
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      aria-label={item.isRead ? 'Leída' : 'Sin leer'}
                      className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                        item.isRead ? 'bg-muted' : 'bg-riwi-primary'
                      }`}
                    />

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-bold text-fg">
                          {item.title}
                        </h2>
                        {!item.isRead ? (
                          <Badge variant="primary">Nueva</Badge>
                        ) : null}
                      </div>
                      <p className="text-sm text-fg-secondary">
                        {item.content}
                      </p>
                      <p className="text-xs text-fg-muted">
                        {formatRelativeNotificationTime(item.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 pl-5.5 sm:pl-0">
                    {!item.isRead ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={markRead.isPending}
                        onClick={() => markRead.mutate(item.id)}
                        className="gap-1.5"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Marcar leída</span>
                      </Button>
                    ) : null}

                    {hasInternalLink ? (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => handleOpenNotification(item)}
                        className="gap-1"
                      >
                        <span>Abrir</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    ) : null}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
