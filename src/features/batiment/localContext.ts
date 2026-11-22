import raw from '@/assets/data/localContext.json';
import { cityContextAt } from '@/shared/data';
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
  if (addressPosition(key) === undefined) {
    const city = cityContextAt(key);
    return city ? contextAt(city.file, city.position) : NOT_EVALUATED;
  }
  return matchesAddresses(file) ? contextAt(file, addressPosition(key)!) : NOT_EVALUATED;
}

type ContextSource = Omit<ContextFile, 'count' | 'keysHash'>;

function contextAt(source: ContextSource, position: number): LocalContext {
  const heat = Number(source.heat[position]);
  const canopy = Number(source.canopy.slice(position * 2, position * 2 + 2));
  const quartier = source.quartiers[source.quartierIndex.charCodeAt(position) - 'a'.charCodeAt(0)];
  return {
    heatClass: heat >= 1 && heat <= 5 ? (heat as HeatClass) : null,
    canopyPercent: Number.isFinite(canopy) ? canopy : null,
    quartier: quartier?.name ?? null,
    burglary: quartier ? { ...quartier.burglary, years: source.burglaryYears } : null,
    collision: quartier ? { ...quartier.collision, years: source.collisionYears } : null,
  };
}
