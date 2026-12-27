import { useState } from 'react';
import { EmptyState } from '@/components/ui';
import { useUiStore } from '@/store/ui.store';
import { ConfirmActionModal } from '../components/ConfirmActionModal';
import { ModerationFilters, type ModerationFiltersValue } from '../components/ModerationFilters';
import { ModerationReportItem } from '../components/ModerationReportItem';
import { ModerationTabs, type SourceTab } from '../components/ModerationTabs';
import { ReportReviewModal } from '../components/ReportReviewModal';
import { MODERATION_ACTIONS } from '../constants/moderation.constants';
// MOCK / DEMO: replace with the real data source when HU-18 is connected.
import { MOCK_MODERATION_REPORTS } from '../mocks/moderation-report.mock';
import type { ModerationActionId, ModerationReport } from '../types/moderation.types';

/**
 * Human moderation inbox (HU-18). Visual stage only: actions do not change or send any data.
 */
export function ModerationPage() {
  const showToast = useUiStore((s) => s.showToast);

  const [tab, setTab] = useState<SourceTab>('ALL');
  const [filters, setFilters] = useState<ModerationFiltersValue>({
    contentType: 'POST',
    status: 'PENDING',
    risk: 'ALL',
  });
  const [selectedReport, setSelectedReport] = useState<ModerationReport | null>(null);
  const [pendingActionId, setPendingActionId] = useState<ModerationActionId | null>(null);
  const [note, setNote] = useState('');

  const visibleReports = MOCK_MODERATION_REPORTS.filter(
    (report) =>
      (tab === 'ALL' || report.source === tab) &&
      (filters.contentType === 'ALL' || report.contentType === filters.contentType) &&
      (filters.status === 'ALL' || report.status === filters.status) &&
      (filters.risk === 'ALL' || report.risk === filters.risk),
  );

  const pendingAction = MODERATION_ACTIONS.find((action) => action.id === pendingActionId);

  const openReview = (report: ModerationReport) => {
    setNote('');
    setSelectedReport(report);
  };

  const confirmAction = () => {
    setPendingActionId(null);
    setSelectedReport(null);
    // MOCK / DEMO: no request is sent and the report is left untouched.
    showToast(`Demo: "${pendingAction?.label}" no modificó ningún dato.`, 'info');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <header>
        <p className="text-xs font-bold tracking-widest text-riwi-primary uppercase">Moderación</p>
        <h1 className="mt-2 text-2xl font-bold text-fg sm:text-3xl">Reportes y alertas</h1>
        <p className="mt-2 text-sm text-fg-muted">
          La IA detecta señales; las decisiones siempre las toma un administrador.
        </p>
      </header>

      <ModerationTabs value={tab} onChange={setTab} />

      <ModerationFilters value={filters} onChange={setFilters} resultCount={visibleReports.length} />

      {visibleReports.length > 0 ? (
        <ul className="space-y-3">
          {visibleReports.map((report) => (
            <li key={report.id}>
              <ModerationReportItem report={report} onSelect={openReview} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No hay reportes"
          description="Ningún elemento coincide con los filtros seleccionados."
        />
      )}

      {/* The review modal is only hidden while confirming, so "Cancelar" returns to it intact. */}
      <ReportReviewModal
        open={selectedReport !== null && pendingActionId === null}
        report={selectedReport}
        note={note}
        onNoteChange={setNote}
        onAction={setPendingActionId}
        onClose={() => setSelectedReport(null)}
      />

      <ConfirmActionModal
        open={pendingActionId !== null}
        actionLabel={pendingAction?.label ?? ''}
        description="Acción de demostración: el estado del reporte no se modificará."
        onCancel={() => setPendingActionId(null)}
        onConfirm={confirmAction}
      />
    </div>
  );
}
