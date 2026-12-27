import { Flag, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui';
import {
  CONTENT_TYPE_LABELS,
  RISK_LABELS,
  SOURCE_LABELS,
  STATUS_BADGE_VARIANTS,
  STATUS_LABELS,
} from '../constants/moderation.constants';
import type { ModerationReport } from '../types/moderation.types';

interface ModerationReportItemProps {
  report: ModerationReport;
  onSelect: (report: ModerationReport) => void;
}

/** Inbox row; the whole card opens the review modal. */
export function ModerationReportItem({ report, onSelect }: ModerationReportItemProps) {
  const Icon = report.source === 'AI' ? Sparkles : Flag;

  return (
    <button
      type="button"
      onClick={() => onSelect(report)}
      aria-haspopup="dialog"
      className="flex w-full cursor-pointer flex-col gap-3 rounded-2xl border border-subtle bg-surface p-4 text-left shadow-xs transition hover:border-riwi-primary/40 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-riwi-primary sm:flex-row sm:items-center sm:gap-4 sm:p-5"
    >
      <span className="flex min-w-0 flex-1 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-riwi-soft text-riwi-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block text-xs font-bold text-riwi-primary">
            {SOURCE_LABELS[report.source]} · #{report.reference}
          </span>
          <span className="mt-0.5 block text-sm font-bold text-fg sm:text-base">
            {report.reason} · {CONTENT_TYPE_LABELS[report.contentType]}
          </span>
          <span className="mt-0.5 block text-sm text-fg-muted">
            {report.reporterName
              ? `${report.reporterName} reportó a ${report.authorName}`
              : report.authorName}
          </span>
        </span>
      </span>

      <span className="flex flex-wrap items-center gap-3 sm:shrink-0">
        <span className="text-xs font-bold text-fg">{RISK_LABELS[report.risk]}</span>
        <Badge variant={STATUS_BADGE_VARIANTS[report.status]} className="text-[11px]">
          {STATUS_LABELS[report.status]}
        </Badge>
        <span className="text-sm text-fg-muted">{report.createdAtLabel}</span>
      </span>
    </button>
  );
}
