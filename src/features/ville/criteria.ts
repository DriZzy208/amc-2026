import { scoreLevel } from '@/features/batiment';
import type { RiskLevel, Sector } from '@/shared/domain';

import type { Measure } from './measures';
import type { Hazard, SectorStats } from './sectorStats';

/**
 * What colors the map: the overall score, or one of its criteria. Lead is not offered: it has no
 * sector data (one request per address).
 */
export type Criterion = 'score' | Hazard;

export const CRITERIA: { id: Criterion; label: string; available: boolean }[] = [
  { id: 'score', label: 'Score global', available: true },
  { id: 'flood', label: 'Inondation', available: true },
  { id: 'heat', label: 'Chaleur', available: true },
  { id: 'storm', label: 'Tempêtes', available: true },
  { id: 'drought', label: 'Sécheresse', available: true },
];

export function criterionLabel(id: Criterion): string {
  return CRITERIA.find((criterion) => criterion.id === id)?.label ?? '';
}

/** A sector with what the map and the list show for the chosen criterion and measure. */
export type ShownSector = Sector & {
  /** Median level of each hazard, same model as the building sheet. */
  levels: Partial<Record<Hazard, RiskLevel>>;
  /** Median overall score out of 100, without lead. */
  score?: number;
  /** Level of the chosen criterion: colors the map and the rows. */
  level: RiskLevel;
  addresses: number;
  /** Addresses to target with the chosen measure. */
  targets: number;
  /** Targets for every measure, for the sector's detail. */
  targetsByMeasure: Record<Measure, number>;
  /** Firefighter calls for flooding per 1,000 addresses: the evidence that sorts the list. */
  callsPer1000: number;
};

/** Takes off the valves already known from permits (only counted per sector). */
function withoutKnownValves(targets: Record<Measure, number>, sector: Sector) {
  return { ...targets, backflow: Math.max(0, targets.backflow - sector.buildingsProtected) };
}

/**
 * Sectors with no value for the criterion are left out, so the map draws them as neutral.
 * Sorted by flood calls per 1,000 addresses, then by number of targets: where it really floods
 * first, not the biggest sectors.
 */
export function shownSectors(
  sectors: Sector[],
  stats: Map<string, SectorStats>,
  criterion: Criterion,
  measure: Measure,
): ShownSector[] {
  return sectors
    .flatMap((sector) => {
      const sectorStats = stats.get(sector.id);
      const levels = sectorStats?.levels ?? {};
      const score = sectorStats?.score;
      const level =
        criterion === 'score'
          ? score === undefined
            ? undefined
            : scoreLevel(score)
          : levels[criterion];
      if (level === undefined) return [];
      const addresses = sectorStats?.addresses ?? 0;
      const targetsByMeasure = withoutKnownValves(
        sectorStats?.targets ?? { all: 0, backflow: 0, pump: 0, barrier: 0, diagnosis: 0 },
        sector,
      );
      return [
        {
          ...sector,
          levels,
          score,
          level,
          addresses,
          targets: targetsByMeasure[measure],
          targetsByMeasure,
          callsPer1000: addresses > 0 ? Math.round((sector.pastFloodCalls * 1000) / addresses) : 0,
        },
      ];
    })
    .sort((a, b) => b.callsPer1000 - a.callsPer1000 || b.targets - a.targets);
}
