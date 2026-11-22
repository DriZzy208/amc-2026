import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  getSector,
  getSectorShapes,
  getSectorStats,
  hasSeenHelp,
  listSectors,
  markHelpSeen,
} from './api';
import { byPriority } from './sector';

const keys = {
  sectors: ['ville', 'sectors'] as const,
  sector: (id: string) => ['ville', 'sectors', id] as const,
  shapes: ['ville', 'shapes'] as const,
  // Bump the version when SectorStats changes shape: the stats are cached for good, and an old
  // cached shape would hide every sector until the app restarts.
  stats: ['ville', 'stats', 2] as const,
  helpSeen: ['ville', 'helpSeen'] as const,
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

export function useSectorStats() {
  return useQuery({ queryKey: keys.stats, queryFn: getSectorStats, staleTime: Infinity });
}

export function useHelpSeen() {
  return useQuery({ queryKey: keys.helpSeen, queryFn: hasSeenHelp, staleTime: Infinity });
}

export function useMarkHelpSeen() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markHelpSeen,
    onSuccess: () => queryClient.setQueryData(keys.helpSeen, true),
  });
}
