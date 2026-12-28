import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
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

interface NotificationsBellProps {
  align?: 'left' | 'right';
}

export function NotificationsBell({ align = 'right' }: NotificationsBellProps) {
  const navigate = useNavigate();
  const { isConnected } = useSocketContext();
  const { data, isLoading } = useNotificationsQuery({ limit: 20 });
  const markRead = useMarkNotificationReadMutation();
  const markAllRead = useMarkAllNotificationsReadMutation();

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = data?.unreadCount ?? 0;
  const recentItems = (data?.items ?? []).slice(0, 5);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelectItem = (item: NotificationItem) => {
    if (!item.isRead) {
      markRead.mutate(item.id);
    }
    setIsOpen(false);
    if (isSafeInternalLink(item.linkUrl)) {
      navigate(item.linkUrl);
    } else {
      navigate('/notifications');
    }
  };

  const badgeLabel = unreadCount > 99 ? '99+' : String(unreadCount);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={
          unreadCount > 0
            ? `Notificaciones (${unreadCount} sin leer)`
            : 'Notificaciones'
        }
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        title="Notificaciones"
        className={`relative cursor-pointer rounded-xl p-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary ${
          isOpen
            ? 'bg-riwi-soft text-riwi-primary'
            : 'text-fg-secondary hover:bg-muted hover:text-fg'
        }`}
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unreadCount > 0 ? (
          <span className="absolute -top-0.5 -right-0.5 inline-flex min-w-4.5 items-center justify-center rounded-full bg-riwi-primary px-1 py-0.5 text-[10px] leading-none font-bold text-white shadow-xs">
            {badgeLabel}
          </span>
        ) : null}
      </button>

      {isOpen ? (
        <div
          role="dialog"
          aria-label="Notificaciones recientes"
          className={`absolute z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-subtle bg-elevated shadow-xl shadow-black/10 sm:w-96 dark:shadow-black/45 ${
            align === 'left' ? 'right-0 lg:left-0 lg:right-auto' : 'right-0'
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-subtle px-4 py-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-fg">Notificaciones</h2>
              <span
                title={isConnected ? 'Conectado en tiempo real' : 'Sincronizando'}
                className={`h-2 w-2 rounded-full ${
                  isConnected ? 'bg-status-success' : 'bg-fg-muted/50'
                }`}
              />
            </div>

            {unreadCount > 0 ? (
              <button
                type="button"
                onClick={() => markAllRead.mutate()}
                disabled={markAllRead.isPending}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-riwi-primary transition hover:bg-riwi-soft disabled:opacity-50"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Marcar todas</span>
              </button>
            ) : null}
          </div>

          <div className="max-h-80 divide-y divide-subtle overflow-y-auto">
            {isLoading ? (
              <div className="space-y-2.5 p-4">
                <div className="h-12 animate-pulse rounded-xl bg-muted" />
                <div className="h-12 animate-pulse rounded-xl bg-muted" />
              </div>
            ) : recentItems.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <p className="text-sm font-semibold text-fg">Estás al día</p>
                <p className="mt-1 text-xs text-fg-muted">
                  Aquí verás avisos oficiales, alertas de proyecto y menciones.
                </p>
              </div>
            ) : (
              recentItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectItem(item)}
                  className={`flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition hover:bg-muted/70 ${
                    !item.isRead ? 'bg-riwi-soft/25' : ''
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      item.isRead ? 'bg-transparent' : 'bg-riwi-primary'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-xs font-bold text-fg">
                        {item.title}
                      </p>
                      <span className="shrink-0 text-[11px] text-fg-muted">
                        {formatRelativeNotificationTime(item.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-fg-secondary">
                      {item.content}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="border-t border-subtle p-2">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                navigate('/notifications');
              }}
              className="w-full cursor-pointer rounded-xl px-3 py-2 text-center text-xs font-semibold text-riwi-primary transition hover:bg-riwi-soft"
            >
              Ver centro de notificaciones
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
