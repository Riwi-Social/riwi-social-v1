import { useId, useState } from 'react';
import { ChevronDown, GraduationCap } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import type { CohortPhase } from '@/shared/types/api.types';
import { useCohortCoders } from '../hooks/useLifecycle';
import type { Cohort } from '../types/lifecycle.types';
import { splitCoders } from '../utils/split-coders';
import { CohortCoderList } from './CohortCoderList';
import { GraduateCohortDialog } from './GraduateCohortDialog';

const PHASE_LABELS: Record<CohortPhase, string> = {
  BASIC: 'Básica',
  ADVANCED: 'Avanzada',
  GRADUATED: 'Graduada',
};

// Date-only strings are parsed as local time to avoid showing the previous day.
const formatDate = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString('es-CO');

/** Cohort summary, its CODERs and the graduation action (HU-12). */
export function CohortCard({ cohort }: { cohort: Cohort }) {
  const panelId = useId();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isGraduating, setIsGraduating] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const canGraduate = cohort.status !== 'FINISHED';
  const coders = useCohortCoders(isExpanded ? cohort.id : null);

  // Only ids that are still CODERs of the cohort are sent.
  const { included, excluded } = splitCoders(coders.data ?? [], selectedIds);
  const excludeUserIds = excluded.map((coder) => coder.id);

  const toggle = (id: string) =>
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );

  return (
    <Card>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-base font-bold break-words text-fg">{cohort.name}</h2>
          <p className="mt-1 text-xs text-fg-muted">
            {formatDate(cohort.startDate)} – {formatDate(cohort.endDate)} · Fase:{' '}
            {PHASE_LABELS[cohort.currentPhase]}
          </p>
        </div>
        <Badge variant={canGraduate ? 'success' : 'default'} className="self-start">
          {canGraduate ? 'Activa' : 'Finalizada'}
        </Badge>
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Button
          variant="outline"
          className="cursor-pointer"
          aria-expanded={isExpanded}
          aria-controls={panelId}
          rightIcon={
            <ChevronDown
              className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          }
          onClick={() => setIsExpanded((current) => !current)}
        >
          {isExpanded ? 'Ocultar CODER' : 'Ver CODER'}
        </Button>
        {canGraduate ? (
          <Button
            className="cursor-pointer"
            leftIcon={<GraduationCap className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setIsGraduating(true)}
          >
            Graduar
          </Button>
        ) : null}
      </div>

      {canGraduate && coders.data ? (
        <p role="status" className="mt-3 text-sm font-semibold text-fg">
          Se graduarán: {included.length} · Excluidos: {excluded.length}
        </p>
      ) : null}

      <div id={panelId}>
        {isExpanded ? (
          <CohortCoderList
            coders={coders}
            isSelectable={canGraduate}
            excludedIds={excludeUserIds}
            onToggle={toggle}
          />
        ) : null}
      </div>

      <GraduateCohortDialog
        cohort={isGraduating ? cohort : null}
        excludeUserIds={excludeUserIds}
        onClose={() => setIsGraduating(false)}
      />
    </Card>
  );
}
