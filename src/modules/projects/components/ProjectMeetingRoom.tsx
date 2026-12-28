import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  PenTool,
  ShieldAlert,
  Video,
} from 'lucide-react';
import { Badge, Button, Card, ErrorState, Skeleton } from '@/components/ui';
import { ApiClientError } from '@/services/api/api-client';
import { useProjectMeetingQuery } from '../hooks/useProjectMeeting';
import type { JitsiMeetExternalApiInstance } from '../types/meeting.types';

interface ProjectMeetingRoomProps {
  projectId: string;
}

const SCRIPT_CACHE = new Map<string, Promise<void>>();

function loadJitsiExternalApi(domain: string): Promise<void> {
  if (typeof window !== 'undefined' && window.JitsiMeetExternalAPI) {
    return Promise.resolve();
  }

  const normalizedDomain = domain
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '');
  const existing = SCRIPT_CACHE.get(normalizedDomain);
  if (existing) return existing;

  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://${normalizedDomain}/external_api.js`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      SCRIPT_CACHE.delete(normalizedDomain);
      reject(new Error('No fue posible cargar la librería de Jitsi Meet.'));
    };
    document.head.appendChild(script);
  });

  SCRIPT_CACHE.set(normalizedDomain, promise);
  return promise;
}

export function ProjectMeetingRoom({ projectId }: ProjectMeetingRoomProps) {
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } =
    useProjectMeetingQuery(projectId);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<JitsiMeetExternalApiInstance | null>(null);
  const [iframeState, setIframeState] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );
  const [iframeError, setIframeError] = useState<string | null>(null);

  const envDomainOverride = (
    import.meta.env.VITE_JITSI_DOMAIN as string | undefined
  )
    ?.trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '');

  const effectiveDomain = envDomainOverride || data?.jitsiDomain || 'meet.jit.si';
  const effectiveMeetingUrl = data
    ? `https://${effectiveDomain}/${data.roomName}`
    : null;

  useEffect(() => {
    if (!data || !containerRef.current) return;

    let cancelled = false;
    setIframeState('loading');
    setIframeError(null);

    const mountRoom = async () => {
      try {
        await loadJitsiExternalApi(effectiveDomain);
        if (cancelled || !containerRef.current || !window.JitsiMeetExternalAPI) {
          return;
        }

        containerRef.current.innerHTML = '';

        const api = new window.JitsiMeetExternalAPI(effectiveDomain, {
          roomName: data.roomName,
          parentNode: containerRef.current,
          width: '100%',
          height: '100%',
          userInfo: {
            displayName: data.participantDisplayName,
          },
          configOverwrite: {
            prejoinPageEnabled: true,
            disableDeepLinking: true,
            disableInviteFunctions: true,
            whiteboard: {
              enabled: true,
            },
          },
          interfaceConfigOverwrite: {
            TOOLBAR_BUTTONS: [
              'microphone',
              'camera',
              'desktop',
              'chat',
              'raisehand',
              'participants-pane',
              'whiteboard',
              'tileview',
              'fullscreen',
              'hangup',
            ],
          },
        });

        apiRef.current = api;
        api.addListener('readyToClose', () => {
          navigate('/projects');
        });
        setIframeState('ready');
      } catch (err) {
        if (cancelled) return;
        setIframeState('error');
        setIframeError(
          err instanceof Error
            ? err.message
            : 'No pudimos iniciar el reproductor de videollamada.',
        );
      }
    };

    void mountRoom();

    return () => {
      cancelled = true;
      apiRef.current?.dispose();
      apiRef.current = null;
    };
  }, [data, effectiveDomain, navigate]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-[540px] w-full" />
      </div>
    );
  }

  if (isError || !data) {
    const isForbidden =
      error instanceof ApiClientError && error.statusCode === 403;

    if (isForbidden) {
      return (
        <Card padding="lg" className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-status-danger-soft text-status-danger">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-fg">
            Acceso restringido a la sala
          </h1>
          <p className="mt-2 text-sm text-fg-secondary">
            Solo los integrantes con estado <span className="font-semibold">APPROVED</span>{' '}
            en el proyecto o Team Leaders de la cohorte pueden entrar a esta videollamada.
          </p>
          <div className="mt-5 flex justify-center">
            <Link to="/projects">
              <Button type="button" variant="secondary" size="sm">
                Volver a proyectos
              </Button>
            </Link>
          </div>
        </Card>
      );
    }

    return (
      <ErrorState
        title="No pudimos cargar la sala de videollamada"
        description={
          error instanceof Error
            ? error.message
            : 'Verifica que el proyecto exista e intenta nuevamente.'
        }
        onRetry={() => {
          void refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-col gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" className="gap-1">
                <Video className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Jitsi Meet</span>
              </Badge>
              {data.excalidrawEnabled ? (
                <Badge variant="accent" className="gap-1">
                  <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pizarra Excalidraw</span>
                </Badge>
              ) : null}
              <Badge variant="default">{effectiveDomain}</Badge>
            </div>
            <h1 className="text-lg font-bold text-fg sm:text-xl">
              {data.projectTitle}
            </h1>
            <p className="text-xs leading-relaxed text-fg-muted">
              Sala segura: <code className="font-mono break-all">{data.roomName}</code> ·
              Usa el botón de pizarra en la barra inferior para abrir Excalidraw.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-subtle pt-3">
            <Link to="/projects" className="shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
              >
                Proyectos
              </Button>
            </Link>

            {effectiveMeetingUrl ? (
              <a
                href={effectiveMeetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0"
              >
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  rightIcon={<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Abrir en nueva pestaña
                </Button>
              </a>
            ) : null}
          </div>

          <p className="rounded-xl border border-subtle bg-muted/40 px-3 py-2 text-xs text-fg-secondary">
            Nota: los servidores públicos como <code className="font-mono">meet.jit.si</code>{' '}
            restringen el embebido en <code className="font-mono">iframe</code> mediante{' '}
            <code className="font-mono">X-Frame-Options / CSP</code>. Si el navegador bloquea el
            marco, usa <strong>Abrir en nueva pestaña</strong> o configura un servidor Jitsi propio en{' '}
            <code className="font-mono">VITE_JITSI_DOMAIN</code>.
          </p>
        </div>
      </Card>

      <Card padding="none" className="overflow-hidden">
        {iframeState === 'error' ? (
          <div className="p-6 text-center">
            <p className="text-sm font-semibold text-fg">
              {iframeError ?? 'No pudimos embeber el IFrame de Jitsi.'}
            </p>
            <p className="mt-1 text-xs text-fg-muted">
              Puedes abrir la sala directamente en otra pestaña con el enlace seguro.
            </p>
            {effectiveMeetingUrl ? (
              <div className="mt-4">
                <a
                  href={effectiveMeetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    rightIcon={<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    Abrir sala Jitsi
                  </Button>
                </a>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="relative h-[540px] w-full bg-slate-950 sm:h-[620px]">
            {iframeState === 'loading' ? (
              <div className="absolute inset-0 flex items-center justify-center bg-surface/80 text-sm font-semibold text-fg-secondary">
                Conectando sala de videollamada y pizarra colaborativa...
              </div>
            ) : null}
            <div ref={containerRef} className="h-full w-full" />
          </div>
        )}
      </Card>
    </div>
  );
}
