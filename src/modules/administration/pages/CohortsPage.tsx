import { Card, EmptyState, ErrorState, Skeleton } from '@/components/ui';
import { CohortCard } from '../components/CohortCard';
import { useCohorts } from '../hooks/useLifecycle';

export function CohortsPage() {
  const cohorts = useCohorts();

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="text-xl font-bold text-fg">Cohortes y graduación</h1>
        <p className="mt-2 text-sm text-fg-secondary">
          Consulta los CODER de cada cohorte y gradúala al finalizar su ciclo.
        </p>
      </Card>

      {cohorts.isPending ? <Skeleton className="h-32 w-full" /> : null}

      {cohorts.isError ? (
        <ErrorState
          title="No fue posible cargar las cohortes"
          onRetry={() => void cohorts.refetch()}
        />
      ) : null}

      {cohorts.data?.length === 0 ? <EmptyState title="No hay cohortes registradas" /> : null}

      {cohorts.data?.map((cohort) => <CohortCard key={cohort.id} cohort={cohort} />)}
    </div>
  );
}
