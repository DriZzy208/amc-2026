import type { AddressRecord, RiskLevel } from '@/shared/domain';

import { computeBuildingScore, type BuildingScore } from './buildingScore';
import { extraHazards } from './climateHazards';
import { overallRisk } from './riskSummary';

// Levels and score of an address from the embedded data only (no request), so they can be computed
// for every address at once: the summary's comparison and the City tab's sectors use them.

export type AddressLevels = {
  /** App flood level (rain capped, river flood and basin), null where the grid has no cell. */
  flood: RiskLevel | null;
  heat: RiskLevel | null;
  storm: RiskLevel | null;
  drought: RiskLevel | null;
};

export function addressLevels(address: AddressRecord): AddressLevels {
  const { risk } = address;
  const { storm, drought } = extraHazards(address.key);
  return {
    // The data script writes 0 when no grid cell was found, and the grid's own rain levels start at 1.
    flood: risk.rain === 0 ? null : overallRisk(risk),
    heat: risk.heat ?? null,
    storm,
    drought,
  };
}

/** Points of a score that do not depend on lead, which is only known after a request per address. */
export function pointsWithoutLead(score: BuildingScore): number {
  return score.criteria.reduce(
    (total, item) => total + (item.id === 'lead' ? 0 : (item.points ?? 0)),
    0,
  );
}

/** Overall score of an address without lead, or null when it has no flood level. */
export function addressScoreWithoutLead(address: AddressRecord): number | null {
  const score = computeBuildingScore({ ...addressLevels(address), lead: null });
  return score ? pointsWithoutLead(score) : null;
}
