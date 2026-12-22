import { CODERS_COPY } from '../constants/coders.constants';
import type { ExploreCoder } from '../types/coder.types';
import { CoderCard, CoderCardSkeleton } from './CoderCard';

const GRID_CLASSES = 'grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3';

interface CoderGridProps {
  coders: ExploreCoder[];
  /** Dims the grid while a new page/filter result replaces the current one. */
  isStale?: boolean;
}

export function CoderGrid({ coders, isStale = false }: CoderGridProps) {
  return (
    <ul
      className={`${GRID_CLASSES} transition-opacity ${isStale ? 'opacity-60' : 'opacity-100'}`}
      aria-busy={isStale}
    >
      {coders.map((coder) => (
        <li key={coder.id} className="min-w-0">
          <CoderCard coder={coder} />
        </li>
      ))}
    </ul>
  );
}

export function CoderGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div role="status" aria-label={CODERS_COPY.loading} className={GRID_CLASSES}>
      {Array.from({ length: count }, (_, index) => (
        <CoderCardSkeleton key={index} />
      ))}
    </div>
  );
}
