import { addressLevels, addressScoreWithoutLead } from '@/features/batiment';
import { ADDRESSES, type LatLng } from '@/shared/data';
import type { AddressRecord, RiskLevel } from '@/shared/domain';

import { measuresFor, type Measure } from './measures';
import { QUARTIERS } from './quartiers';

/** Hazards a sector gets a level for, from its addresses. */
export type Hazard = 'flood' | 'heat' | 'storm' | 'drought';
const HAZARDS: Hazard[] = ['flood', 'heat', 'storm', 'drought'];

/** Figures computed from the addresses inside a sector. */
export type SectorStats = {
  addresses: number;
  /**
   * Median level of each hazard over the sector's addresses, with the building sheet's model. A median
   * and not the most common level: in these boroughs over half the addresses sit at the top class of
   * the City's grid, so the most common level was the same everywhere.
   */
  levels: Partial<Record<Hazard, RiskLevel>>;
  /** Median overall score (0-100) of the addresses, without lead (one request per address). */
  score?: number;
  /** Addresses where each measure would be recommended; 'all' counts those with at least one. */
  targets: Record<Measure, number>;
};

type Box = { minLat: number; maxLat: number; minLng: number; maxLng: number };

function boxOf(rings: LatLng[][]): Box {
  const points = rings.flat();
  const lats = points.map((p) => p.latitude);
  const lngs = points.map((p) => p.longitude);
  return {
    minLat: Math.min(...lats),
    maxLat: Math.max(...lats),
    minLng: Math.min(...lngs),
    maxLng: Math.max(...lngs),
  };
}

/** Ray casting: counts the ring edges crossed by a ray going east from the point. */
function inRing(lat: number, lng: number, ring: LatLng[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i];
    const b = ring[j];
    if (
      a.latitude > lat !== b.latitude > lat &&
      lng <
        ((b.longitude - a.longitude) * (lat - a.latitude)) / (b.latitude - a.latitude) + a.longitude
    ) {
      inside = !inside;
    }
  }
  return inside;
}

/** Middle value (the higher one for an even count, as risk errs on the safe side), or undefined. */
function median(values: number[]): number | undefined {
  if (values.length === 0) return undefined;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

/** Places every address in its quartier once, then aggregates. Runs once (stats are cached for good). */
export function computeSectorStats(
  addressList: AddressRecord[] = ADDRESSES,
  quartiers: { id: string; borough: string; rings: LatLng[][] }[] = QUARTIERS,
): Map<string, SectorStats> {
  const areas = quartiers.map((q) => ({ ...q, box: boxOf(q.rings) }));
  const acc = new Map<
    string,
    {
      addresses: number;
      levels: Record<Hazard, number[]>;
      scores: number[];
      targets: Record<Measure, number>;
    }
  >();

  for (const address of addressList) {
    const { lat, lng } = address;
    const area = areas.find(
      ({ borough, box, rings }) =>
        borough === address.borough &&
        lat >= box.minLat &&
        lat <= box.maxLat &&
        lng >= box.minLng &&
        lng <= box.maxLng &&
        rings.some((ring) => inRing(lat, lng, ring)),
    );
    if (!area) continue;

    let entry = acc.get(area.id);
    if (!entry) {
      entry = {
        addresses: 0,
        levels: { flood: [], heat: [], storm: [], drought: [] },
        scores: [],
        targets: { all: 0, backflow: 0, pump: 0, barrier: 0, diagnosis: 0 },
      };
      acc.set(area.id, entry);
    }
    entry.addresses += 1;
    const levels = addressLevels(address);
    for (const hazard of HAZARDS) {
      const level = levels[hazard];
      if (level !== null) entry.levels[hazard].push(level);
    }
    const score = addressScoreWithoutLead(address);
    if (score !== null) entry.scores.push(score);
    const measures = measuresFor(address.risk);
    if (measures.length > 0) entry.targets.all += 1;
    for (const measure of measures) entry.targets[measure] += 1;
  }

  const result = new Map<string, SectorStats>();
  for (const [id, { addresses, levels, scores, targets }] of acc) {
    const medianLevels: Partial<Record<Hazard, RiskLevel>> = {};
    for (const hazard of HAZARDS) {
      const value = median(levels[hazard]);
      if (value !== undefined) medianLevels[hazard] = value as RiskLevel;
    }
    const score = median(scores);
    result.set(id, {
      addresses,
      levels: medianLevels,
      score: score === undefined ? undefined : Math.round(score),
      targets,
    });
  }
  return result;
}
