import raw from '@/assets/data/localContext.json';
import type { AddressKey } from '@/shared/domain';

import { addressPosition, matchesAddresses } from './climateHazards';

// Heat islands, canopy and neighbourhood statistics (scripts/data/build_local_context.py).
// Descriptive only: none of these values enter the building score.
export type Comparison = 'higher' | 'similar' | 'lower';
type QuartierStat = { rate: number; level: Comparison };
type ContextFile = {
  count: number;
  keysHash: number;
  heat: string;
  canopy: string;
  quartierIndex: string;
  burglaryYears: [number, number];
  collisionYears: [number, number];
  quartiers: { name: string; burglary: QuartierStat; collision: QuartierStat }[];
};
const file = raw as ContextFile;

export type HeatClass = 1 | 2 | 3 | 4 | 5;
export type NeighbourhoodStat = QuartierStat & { years: [number, number] };
export type LocalContext = {
  heatClass: HeatClass | null;
  canopyPercent: number | null;
  quartier: string | null;
  burglary: NeighbourhoodStat | null;
  collision: NeighbourhoodStat | null;
};

const NOT_EVALUATED: LocalContext = {
  heatClass: null,
  canopyPercent: null,
  quartier: null,
  burglary: null,
  collision: null,
};

export function localContext(key: AddressKey): LocalContext {
  const position = matchesAddresses(file) ? addressPosition(key) : undefined;
  if (position === undefined) return NOT_EVALUATED;

  const heat = Number(file.heat[position]);
  const canopy = Number(file.canopy.slice(position * 2, position * 2 + 2));
  const quartier = file.quartiers[file.quartierIndex.charCodeAt(position) - 'a'.charCodeAt(0)];
  return {
    heatClass: heat >= 1 && heat <= 5 ? (heat as HeatClass) : null,
    canopyPercent: Number.isFinite(canopy) ? canopy : null,
    quartier: quartier?.name ?? null,
    burglary: quartier ? { ...quartier.burglary, years: file.burglaryYears } : null,
    collision: quartier ? { ...quartier.collision, years: file.collisionYears } : null,
  };
}
