import { mock } from '@/shared/api';
import { SECTORS, type SectorRecord } from '@/shared/data';
import type { Sector } from '@/shared/domain';

import { QUARTIERS, sectorIdOf } from './quartiers';
import type { SectorShape } from './types';

// Sector aggregates are precomputed by scripts/data and embedded in the app, so there is no live
// variant: mock() only adds latency to keep loading states honest.

function toSector({ polygon, ...sector }: SectorRecord): Sector {
  const quartier = QUARTIERS.find((q) => sectorIdOf(q) === sector.id);
  return quartier ? { ...sector, name: quartier.name } : sector;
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
  const official = QUARTIERS.map((q) => ({ id: sectorIdOf(q), rings: q.rings }));
  const officialIds = new Set(official.map((shape) => shape.id));
  // A sector outside the official neighbourhoods keeps the outline from sectors.json.
  const others = SECTORS.filter((s) => !officialIds.has(s.id)).map(({ id, polygon }) => ({
    id,
    rings: [polygon],
  }));
  return mock([...official, ...others]);
}
