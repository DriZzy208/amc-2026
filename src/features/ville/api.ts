import { mock } from '@/shared/api';
import { SECTORS, type SectorRecord } from '@/shared/data';
import type { Sector } from '@/shared/domain';

import type { SectorShape } from './types';

// Sector aggregates are precomputed by scripts/data and embedded in the app, so there is no live
// variant: mock() only adds latency to keep loading states honest.

function toSector({ polygon, ...sector }: SectorRecord): Sector {
  return sector;
}

export function listSectors(): Promise<Sector[]> {
  return mock(SECTORS.map(toSector));
}

export async function getSector(id: string): Promise<Sector> {
  const record = SECTORS.find((s) => s.id === id);
  if (!record) throw new Error('Secteur introuvable');
  return mock(toSector(record));
}

export function getSectorShapes(): Promise<SectorShape[]> {
  return mock(SECTORS.map(({ id, polygon }) => ({ id, coordinates: polygon })));
}
