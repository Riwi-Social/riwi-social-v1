import type { AcademicGroupType } from '@/shared/types/api.types';
import type { CoderTextFilters } from '../types/coder.types';

export const CODERS_PAGE_SIZE = 12;
export const CODERS_SEARCH_DEBOUNCE_MS = 300;
export const CODERS_MAX_VISIBLE_SKILLS = 4;

export const EMPTY_CODER_FILTERS: CoderTextFilters = {
  search: '',
  group: '',
  skill: '',
};

/** Builds the route of a coder's technical profile (HU-09). */
export const buildCoderProfilePath = (userId: string): string =>
  `/profile/${encodeURIComponent(userId)}`;

/**
 * UI copy of the directory. The app has no global i18n layer (RN-14 scopes the
 * ES/EN switch to Profile, Showcase and CV), so texts live here in one place.
 */
export const CODERS_COPY = {
  title: 'Explorar compañeros',
  description:
    'Descubre compañeros de tu cohorte, conoce sus habilidades y encuentra personas para trabajar en proyectos.',
  searchLabel: 'Buscar compañeros por nombre',
  searchPlaceholder: 'Busca por nombre...',
  clearSearch: 'Limpiar búsqueda',
  filtersLabel: 'Filtros',
  groupLabel: 'Grupo o clan',
  groupPlaceholder: 'Todos los clanes',
  skillLabel: 'Skill',
  skillPlaceholder: 'Todas las skills',
  clearFilters: 'Limpiar filtros',
  resultsCount: (total: number) => `${total} ${total === 1 ? 'coder' : 'coders'}`,
  updating: 'Actualizando resultados',
  loading: 'Cargando compañeros',
  viewProfile: 'Ver perfil',
  viewProfileOf: (name: string) => `Ver perfil de ${name}`,
  githubOf: (name: string) => `GitHub de ${name}`,
  linkedinOf: (name: string) => `LinkedIn de ${name}`,
  noBio: 'Aún no ha agregado una biografía.',
  noSkills: 'Sin skills registradas',
  moreSkills: (count: number) => `+${count}`,
  groupType: {
    CLAN: 'Clan',
    ROUTE: 'Ruta',
  } satisfies Record<AcademicGroupType, string>,
  emptyTitle: 'Aún no hay compañeros en tu cohorte',
  emptyDescription: 'Cuando se registren más coders en tu cohorte aparecerán aquí.',
  noResultsTitle: 'No encontramos compañeros',
  noResultsDescription: 'Prueba con otro nombre o ajusta los filtros de clan y skill.',
  errorTitle: 'No pudimos cargar el directorio',
  errorDescription: 'Ocurrió un problema al consultar a tus compañeros. Intenta nuevamente.',
  forbiddenTitle: 'No tienes acceso al directorio',
  forbiddenDescription:
    'El directorio solo está disponible para usuarios activos asignados a una cohorte.',
  unavailableTitle: 'El directorio aún no está disponible',
  unavailableDescription: 'El servicio de exploración de compañeros no respondió. Intenta más tarde.',
  paginationLabel: 'Paginación del directorio',
  previousPage: 'Anterior',
  nextPage: 'Siguiente',
  pageStatus: (page: number, totalPages: number) => `Página ${page} de ${totalPages}`,
} as const;
