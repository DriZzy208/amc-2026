import AsyncStorage from '@react-native-async-storage/async-storage';

import rawCitySectors from '@/assets/data/citywide/sectors.json';
import { mock } from '@/shared/api';
import { SECTORS, type LatLng, type SectorRecord } from '@/shared/data';
import type { Sector } from '@/shared/domain';
import { t } from '@/shared/i18n';

import { QUARTIERS, sectorIdOf } from './quartiers';
import { computeSectorStats, type SectorStats } from './sectorStats';
import type { SectorShape } from './types';

// Sector aggregates are precomputed by scripts/data and embedded in the app, so there is no live
// variant: mock() only adds latency to keep loading states honest.

// The 63 quartiers and 14 linked cities outside the 3 original boroughs, with figures computed ahead of time
// (scripts/data/build_city_sectors.py) so this tab never loads every address.
type CitySector = Sector & { rings: LatLng[][]; stats: SectorStats };
const CITY_SECTORS = rawCitySectors as unknown as CitySector[];

function citySector({ rings, stats, ...sector }: CitySector): Sector {
  return sector;
}

function toSector({ polygon, ...sector }: SectorRecord): Sector {
  const quartier = QUARTIERS.find((q) => sectorIdOf(q) === sector.id);
  return quartier ? { ...sector, name: quartier.name } : sector;
}

/** Figures of each sector from its addresses: computed once, then cached by React Query. */
export function getSectorStats() {
  const stats = computeSectorStats();
  for (const sector of CITY_SECTORS) stats.set(sector.id, sector.stats);
  return mock(stats);
}

export function listSectors(): Promise<Sector[]> {
  return mock([...SECTORS.map(toSector), ...CITY_SECTORS.map(citySector)]);
}

export async function getSector(id: string): Promise<Sector> {
  const record = SECTORS.find((s) => s.id === id);
  if (record) return mock(toSector(record));
  const city = CITY_SECTORS.find((s) => s.id === id);
  if (!city) throw new Error(t('Secteur introuvable', 'Area not found'));
  return mock(citySector(city));
}

export function getSectorShapes(): Promise<SectorShape[]> {
  const official = QUARTIERS.map((q) => ({ id: sectorIdOf(q), rings: q.rings }));
  const officialIds = new Set(official.map((shape) => shape.id));
  // A sector outside the official neighbourhoods keeps the outline from sectors.json.
  const others = SECTORS.filter((s) => !officialIds.has(s.id)).map(({ id, polygon }) => ({
    id,
    rings: [polygon],
  }));
  const city = CITY_SECTORS.map(({ id, rings }) => ({ id, rings }));
  return mock([...official, ...others, ...city]);
}

// Remembered on the phone so the explanation opens by itself only on the first visit.
const HELP_SEEN_KEY = 'ville.helpSeen';

export async function hasSeenHelp(): Promise<boolean> {
  return (await AsyncStorage.getItem(HELP_SEEN_KEY)) !== null;
}

export function markHelpSeen(): Promise<void> {
  return AsyncStorage.setItem(HELP_SEEN_KEY, '1');
}
