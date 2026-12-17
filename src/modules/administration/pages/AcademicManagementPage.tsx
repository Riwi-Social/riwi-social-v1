import { useMemo, useState, type ReactNode } from 'react';
import { Plus, Users } from 'lucide-react';
import { Button, Select, type SelectOption } from '@/components/ui';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import { AcademicGroupCard } from '../components/academic/AcademicGroupCard';
import { AcademicGroupFormModal } from '../components/academic/AcademicGroupFormModal';
import { AcademicListState, type AcademicListStatus } from '../components/academic/AcademicListState';
import {
  AcademicGroupCardSkeleton,
  CohortCardSkeleton,
  TlTableSkeleton,
} from '../components/academic/AcademicSkeletons';
import { AssignTlModal } from '../components/academic/AssignTlModal';
import { CohortCard } from '../components/academic/CohortCard';
import { CohortDetailsModal } from '../components/academic/CohortDetailsModal';
import { CohortEditDatesModal } from '../components/academic/CohortEditDatesModal';
import { CohortFormModal } from '../components/academic/CohortFormModal';
import { GroupTlModal } from '../components/academic/GroupTlModal';
import { TlAssignmentsTable } from '../components/academic/TlAssignmentsTable';
import { PageHeader } from '../components/shell/PageHeader';
import {
  MOCK_COHORTS,
  MOCK_GROUP_VIEWS,
  MOCK_TL_ASSIGNMENTS,
  MOCK_TL_CANDIDATES,
} from '../mocks/academic.mocks';
import type { AcademicGroupView, Cohort } from '../types/academic.types';
import { formatAssignmentCount, formatGroupCount, GROUP_TYPE_LABELS, GROUP_TYPES } from '../utils/academic-format';

/* ---- Data source: mocks only. Replace with TanStack Query hooks when the API is integrated. ---- */
const cohorts = MOCK_COHORTS;
const groups = MOCK_GROUP_VIEWS;
const assignments = MOCK_TL_ASSIGNMENTS;
const tlCandidates = MOCK_TL_CANDIDATES;
const DATA_STATUS: AcademicListStatus = 'ready';

const ALL = 'ALL';

const TYPE_FILTER_OPTIONS: SelectOption[] = [
  { value: ALL, label: 'Todos los tipos' },
  ...GROUP_TYPES.map((type) => ({ value: type, label: GROUP_TYPE_LABELS[type] })),
];

const NOT_PERSISTED_NOTICE = 'Los cambios aún no se guardan: falta conectar el backend.';

/**
 * Academic management (HU-06): cohorts, clans/routes and Team Leader assignments.
 * UI only: no persistence and no HTTP. Submitting a form validates it and shows a notice.
 */
export function AcademicManagementPage() {
  const user = useAuthStore((state) => state.user);
  const showToast = useUiStore((state) => state.showToast);

  // ADMIN manages. TL is read-only (contract: only ADMIN mutates; TL can read).
  // With no session yet (auth is HU-07) the admin view is shown so the screen can be developed.
  const canManage = user === null || user.role === 'ADMIN';

  /* ------------------------------- Filters -------------------------------- */
  const [cohortFilter, setCohortFilter] = useState(ALL);
  const [typeFilter, setTypeFilter] = useState(ALL);

  const cohortFilterOptions = useMemo<SelectOption[]>(
    () => [
      { value: ALL, label: 'Todas las cohortes' },
      ...cohorts.map((cohort) => ({ value: cohort.id, label: cohort.name })),
    ],
    [],
  );

  const filteredGroups = useMemo(
    () =>
      groups.filter(
        (group) =>
          (cohortFilter === ALL || group.cohortId === cohortFilter) &&
          (typeFilter === ALL || group.type === typeFilter),
      ),
    [cohortFilter, typeFilter],
  );

  /* ------------------------- Derived data & counters ------------------------ */
  const cohortNameById = useMemo(() => new Map(cohorts.map((c) => [c.id, c.name])), []);

  const groupCountByCohort = useMemo(() => {
    const counts = new Map<string, number>();
    for (const group of groups) counts.set(group.cohortId, (counts.get(group.cohortId) ?? 0) + 1);
    return counts;
  }, []);

  // Same rule used by the table: only assignments that point to an existing group.
  // The counter and the table share this list so they can never disagree.
  const visibleAssignments = useMemo(() => {
    const knownGroupIds = new Set(groups.map((group) => group.id));
    return assignments.filter((item) => knownGroupIds.has(item.groupId));
  }, []);

  /* ------------------------------ Dialog state ------------------------------ */
  const [createCohortOpen, setCreateCohortOpen] = useState(false);
  const [cohortDetails, setCohortDetails] = useState<Cohort | null>(null);
  const [editingCohort, setEditingCohort] = useState<Cohort | null>(null);
  const [groupForm, setGroupForm] = useState<{ defaultCohortId: string } | null>(null);
  const [groupView, setGroupView] = useState<{ group: AcademicGroupView; title: string } | null>(
    null,
  );
  // Stacked above `groupView`: closing it returns to the group dialog.
  const [assignForm, setAssignForm] = useState<{ defaultGroupId: string } | null>(null);

  const openGroupView = (group: AcademicGroupView, title: string) =>
    setGroupView({ group, title });

  // From cohort details, "Editar fechas" / "Crear grupo" / a group link replace the dialog.
  const editDatesFromDetails = (cohort: Cohort) => {
    setCohortDetails(null);
    setEditingCohort(cohort);
  };
  const createGroupFromDetails = (cohort: Cohort) => {
    setCohortDetails(null);
    setGroupForm({ defaultCohortId: cohort.id });
  };
  const viewGroupFromDetails = (group: AcademicGroupView) => {
    setCohortDetails(null);
    openGroupView(group, 'Ver grupo');
  };

  const clearFilters = () => {
    setCohortFilter(ALL);
    setTypeFilter(ALL);
  };

  const viewedGroupAssignments = groupView
    ? visibleAssignments.filter((item) => item.groupId === groupView.group.id)
    : [];

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="Administración"
        title="Gestión académica"
        description="Organiza las cohortes, administra clanes y rutas y asigna Team Leaders."
        actions={
          canManage ? (
            <>
              <Button
                variant="outline"
                onClick={() => setGroupForm({ defaultCohortId: '' })}
                leftIcon={<Users className="h-4 w-4" aria-hidden="true" />}
              >
                Crear grupo
              </Button>
              <Button
                onClick={() => setCreateCohortOpen(true)}
                leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              >
                Crear cohorte
              </Button>
            </>
          ) : null
        }
      />

      {/* ------------------------------ Cohortes ------------------------------ */}
      <section aria-labelledby="cohorts-heading" className="space-y-4">
        <h2 id="cohorts-heading" className="text-xl font-bold text-fg">
          Cohortes <span className="ml-1 text-sm font-medium text-fg-muted">{cohorts.length}</span>
        </h2>
        <AcademicListState
          status={DATA_STATUS}
          isEmpty={cohorts.length === 0}
          skeleton={<CardGrid>{[0, 1, 2].map((i) => <CohortCardSkeleton key={i} />)}</CardGrid>}
          emptyTitle="Aún no hay cohortes"
          emptyDescription={canManage ? 'Crea la primera cohorte para empezar.' : undefined}
          emptyAction={
            canManage ? <Button onClick={() => setCreateCohortOpen(true)}>Crear cohorte</Button> : null
          }
        >
          <CardGrid>
            {cohorts.map((cohort) => (
              <CohortCard
                key={cohort.id}
                cohort={cohort}
                groupCount={groupCountByCohort.get(cohort.id) ?? 0}
                canManage={canManage}
                onViewDetails={setCohortDetails}
                onEditDates={setEditingCohort}
              />
            ))}
          </CardGrid>
        </AcademicListState>
      </section>

      {/* --------------------------- Clanes y rutas --------------------------- */}
      <section aria-labelledby="groups-heading" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="groups-heading" className="text-xl font-bold text-fg">
              Clanes y rutas
            </h2>
            <p className="mt-0.5 text-sm text-fg-muted">{formatGroupCount(filteredGroups.length)}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="sm:w-52">
              <Select
                aria-label="Filtrar por cohorte"
                options={cohortFilterOptions}
                value={cohortFilter}
                onChange={(e) => setCohortFilter(e.target.value)}
              />
            </div>
            <div className="sm:w-52">
              <Select
                aria-label="Filtrar por tipo"
                options={TYPE_FILTER_OPTIONS}
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              />
            </div>
          </div>
        </div>

        <AcademicListState
          status={DATA_STATUS}
          isEmpty={filteredGroups.length === 0}
          skeleton={<CardGrid>{[0, 1, 2].map((i) => <AcademicGroupCardSkeleton key={i} />)}</CardGrid>}
          emptyTitle={groups.length === 0 ? 'Aún no hay clanes ni rutas' : 'Ningún grupo coincide con los filtros'}
          emptyDescription={
            groups.length === 0
              ? canManage
                ? 'Crea el primer clan o ruta para empezar.'
                : undefined
              : 'Prueba con otra cohorte o tipo.'
          }
          emptyAction={
            groups.length === 0 ? (
              canManage ? (
                <Button onClick={() => setGroupForm({ defaultCohortId: '' })}>Crear grupo</Button>
              ) : null
            ) : (
              <Button variant="outline" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            )
          }
        >
          <CardGrid>
            {filteredGroups.map((group) => (
              <AcademicGroupCard
                key={group.id}
                group={group}
                cohortName={cohortNameById.get(group.cohortId) ?? 'Sin cohorte'}
                assignments={visibleAssignments.filter((item) => item.groupId === group.id)}
                canManage={canManage}
                onViewGroup={(target) => openGroupView(target, 'Ver grupo')}
                onManageTls={(target) => openGroupView(target, 'Gestionar Team Leaders')}
              />
            ))}
          </CardGrid>
        </AcademicListState>
      </section>

      {/* ------------------------- Gestión de Team Leaders ------------------------- */}
      <section aria-labelledby="tls-heading" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="tls-heading" className="text-xl font-bold text-fg">
              Gestión de Team Leaders
            </h2>
            <p className="mt-0.5 text-sm text-fg-muted">
              {formatAssignmentCount(visibleAssignments.length)}
            </p>
          </div>
          {canManage ? (
            <Button
              variant="outline"
              onClick={() => setAssignForm({ defaultGroupId: '' })}
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            >
              Asignar Team Leader
            </Button>
          ) : null}
        </div>

        <AcademicListState
          status={DATA_STATUS}
          isEmpty={visibleAssignments.length === 0}
          skeleton={<TlTableSkeleton />}
          emptyTitle="Aún no hay asignaciones"
          emptyDescription="Aquí aparecerán los Team Leaders asignados a cada grupo."
        >
          <TlAssignmentsTable assignments={visibleAssignments} groups={groups} />
        </AcademicListState>
      </section>

      {/* -------------------------------- Dialogs -------------------------------- */}
      <CohortFormModal
        open={createCohortOpen}
        onClose={() => setCreateCohortOpen(false)}
        onSubmit={(values) => {
          setCreateCohortOpen(false);
          showToast(`Cohorte «${values.name.trim()}» validada. ${NOT_PERSISTED_NOTICE}`, 'info');
        }}
      />

      <CohortDetailsModal
        cohort={cohortDetails}
        groups={cohortDetails ? groups.filter((g) => g.cohortId === cohortDetails.id) : []}
        canManage={canManage}
        onClose={() => setCohortDetails(null)}
        onViewGroup={viewGroupFromDetails}
        onEditDates={editDatesFromDetails}
        onCreateGroup={createGroupFromDetails}
      />

      <CohortEditDatesModal
        cohort={editingCohort}
        onClose={() => setEditingCohort(null)}
        onSubmit={() => {
          const name = editingCohort?.name ?? 'la cohorte';
          setEditingCohort(null);
          showToast(`Fechas de ${name} validadas. ${NOT_PERSISTED_NOTICE}`, 'info');
        }}
      />

      <AcademicGroupFormModal
        open={groupForm !== null}
        cohorts={cohorts}
        defaultCohortId={groupForm?.defaultCohortId}
        onClose={() => setGroupForm(null)}
        onSubmit={(values) => {
          setGroupForm(null);
          showToast(`Grupo «${values.name.trim()}» validado. ${NOT_PERSISTED_NOTICE}`, 'info');
        }}
      />

      <GroupTlModal
        group={groupView?.group ?? null}
        title={groupView?.title ?? 'Ver grupo'}
        cohortName={groupView ? (cohortNameById.get(groupView.group.cohortId) ?? 'Sin cohorte') : ''}
        assignments={viewedGroupAssignments}
        canManage={canManage}
        onClose={() => setGroupView(null)}
        onAddAssignment={(target) => setAssignForm({ defaultGroupId: target.id })}
      />

      {/* Rendered after the group dialog: opened on top of it, closing returns to it. */}
      <AssignTlModal
        open={assignForm !== null}
        groups={groups}
        cohorts={cohorts}
        tlCandidates={tlCandidates}
        assignments={visibleAssignments}
        defaultGroupId={assignForm?.defaultGroupId}
        onClose={() => setAssignForm(null)}
        onSubmit={() => {
          setAssignForm(null);
          showToast(`Asignación de Team Leader validada. ${NOT_PERSISTED_NOTICE}`, 'info');
        }}
      />
    </div>
  );
}

/** Responsive card grid shared by the cohort and group sections. */
function CardGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{children}</div>;
}
