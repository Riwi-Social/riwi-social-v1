import { useId } from 'react';
import { X } from 'lucide-react';
import { Badge, Button, Modal } from '@/components/ui';
import {
  CONTENT_TYPE_LABELS,
  MODERATION_ACTIONS,
  RISK_LABELS,
  ROLE_LABELS,
  SOURCE_LABELS,
  STATUS_BADGE_VARIANTS,
  STATUS_LABELS,
} from '../constants/moderation.constants';
import type { ModerationActionId, ModerationReport } from '../types/moderation.types';

interface ReportReviewModalProps {
  open: boolean;
  report: ModerationReport | null;
  note: string;
  onNoteChange: (note: string) => void;
  onAction: (actionId: ModerationActionId) => void;
  onClose: () => void;
}

export function ReportReviewModal({
  open,
  report,
  note,
  onNoteChange,
  onAction,
  onClose,
}: ReportReviewModalProps) {
  const titleId = useId();
  const noteId = useId();

  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} className="max-w-4xl">
      {report ? (
        <>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-bold text-riwi-primary">
                {SOURCE_LABELS[report.source]} · #{report.reference}
              </p>
              <h2 id={titleId} className="mt-1 text-lg font-bold text-fg">
                {report.reason} · {CONTENT_TYPE_LABELS[report.contentType]}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar revisión"
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-fg-secondary transition hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,1fr)_240px]">
            <div className="space-y-5">
              <section>
                <h3 className="text-sm font-bold text-fg">Contenido original</h3>
                <p className="mt-2.5 rounded-xl border border-subtle bg-app p-4 text-sm break-words text-fg-secondary">
                  {report.content}
                </p>
              </section>

              <section>
                <h3 className="text-sm font-bold text-fg">Contexto del reporte</h3>
                <p className="mt-2.5 text-sm break-words text-fg-secondary">{report.context}</p>
              </section>

              <section>
                <h3 className="text-sm font-bold text-fg">
                  <label htmlFor={noteId}>Observación administrativa</label>
                </h3>
                <textarea
                  id={noteId}
                  rows={4}
                  value={note}
                  onChange={(event) => onNoteChange(event.target.value)}
                  className="mt-2.5 block w-full resize-y rounded-xl border border-subtle bg-surface p-3 text-sm text-fg focus:border-riwi-primary focus:outline-none focus:ring-3 focus:ring-riwi-primary/15"
                />
              </section>
            </div>

            <dl className="space-y-3.5 self-start rounded-xl bg-app p-4 text-sm">
              {[
                { term: 'Reportado por', name: report.reporterName, role: report.reporterRole },
                { term: 'Usuario reportado', name: report.authorName, role: report.authorRole },
              ].map(({ term, name, role }) => (
                <div key={term}>
                  <dt className="text-fg-muted">{term}</dt>
                  <dd className="flex flex-wrap items-center gap-x-2 gap-y-1 font-bold text-fg">
                    {name ?? 'Detección por IA'}
                    {role ? (
                      <Badge variant="primary" className="text-[11px]">
                        {ROLE_LABELS[role]}
                      </Badge>
                    ) : null}
                  </dd>
                </div>
              ))}
              {[
                ['Tipo de contenido', CONTENT_TYPE_LABELS[report.contentType]],
                ['Fecha', report.createdAtLabel],
                ['Riesgo', RISK_LABELS[report.risk]],
              ].map(([term, detail]) => (
                <div key={term}>
                  <dt className="text-fg-muted">{term}</dt>
                  <dd className="font-bold text-fg">{detail}</dd>
                </div>
              ))}
              <div>
                <dt className="text-fg-muted">Estado</dt>
                <dd className="mt-1">
                  <Badge variant={STATUS_BADGE_VARIANTS[report.status]} className="text-[11px]">
                    {STATUS_LABELS[report.status]}
                  </Badge>
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 border-t border-subtle pt-6 sm:flex-row sm:flex-wrap">
            {MODERATION_ACTIONS.map((action) => (
              <Button
                key={action.id}
                variant="outline"
                size="lg"
                onClick={() => onAction(action.id)}
              >
                {action.label}
              </Button>
            ))}
          </div>
        </>
      ) : null}
    </Modal>
  );
}
