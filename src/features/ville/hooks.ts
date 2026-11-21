import { useQuery } from '@tanstack/react-query';

import { getSector, getSectorShapes, listSectors } from './api';
import { byPriority } from './sector';

const keys = {
  sectors: ['ville', 'sectors'] as const,
  sector: (id: string) => ['ville', 'sectors', id] as const,
  shapes: ['ville', 'shapes'] as const,
};

export function useSectors() {
  return useQuery({ queryKey: keys.sectors, queryFn: listSectors });
}

/** Same cache entry as useSectors, sorted by unprotected buildings (most first). */
export function usePrioritySectors() {
  return useQuery({ queryKey: keys.sectors, queryFn: listSectors, select: byPriority });
}

export function useSector(id: string) {
  return useQuery({ queryKey: keys.sector(id), queryFn: () => getSector(id) });
}

export function useSectorShapes() {
  return useQuery({ queryKey: keys.shapes, queryFn: getSectorShapes });
}
