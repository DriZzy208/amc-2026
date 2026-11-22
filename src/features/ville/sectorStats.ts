import { ADDRESSES, type LatLng } from '@/shared/data';
import type { RiskLevel } from '@/shared/domain';

import { measuresFor, type Measure } from './measures';
import { QUARTIERS } from './quartiers';

/** Figures computed from the addresses inside a sector. */
export type SectorStats = {
  addresses: number;
  /** Most common heat level (ties go to the higher level). */
  heat?: RiskLevel;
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

/** Places every address in its quartier once, then aggregates. About 20 ms for 49 000 addresses. */
export function computeSectorStats(): Map<string, SectorStats> {
  const areas = QUARTIERS.map((q) => ({ ...q, box: boxOf(q.rings) }));
  const acc = new Map<
    string,
    { addresses: number; heat: number[]; targets: Record<Measure, number> }
  >();

  for (const address of ADDRESSES) {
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
        heat: [0, 0, 0, 0, 0, 0],
        targets: { all: 0, backflow: 0, pump: 0, barrier: 0, diagnosis: 0 },
      };
      acc.set(area.id, entry);
    }
    entry.addresses += 1;
    if (address.risk.heat !== undefined) entry.heat[address.risk.heat] += 1;
    const measures = measuresFor(address.risk);
    if (measures.length > 0) entry.targets.all += 1;
    for (const measure of measures) entry.targets[measure] += 1;
  }

  const result = new Map<string, SectorStats>();
  for (const [id, { addresses, heat, targets }] of acc) {
    let best = -1;
    heat.forEach((count, level) => {
      if (count > 0 && (best < 0 || count >= heat[best])) best = level;
    });
    result.set(id, {
      addresses,
      heat: best < 0 ? undefined : (best as RiskLevel),
      targets,
    });
  }
  return result;
}
