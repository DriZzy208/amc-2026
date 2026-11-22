import { ADDRESSES } from '@/shared/data';

import { computeBuildingScore, type BuildingScore } from './buildingScore';
import { extraHazards } from './climateHazards';
import { overallRisk } from './riskSummary';

// Puts a score in context: the share of the app's addresses that are less exposed. Lead is left out on
// both sides, since it is only known after a request per address.

const knownPoints = (score: BuildingScore) =>
  score.criteria.reduce((total, item) => total + (item.id === 'lead' ? 0 : (item.points ?? 0)), 0);

let sorted: number[] | null = null;

/** Scores of every address without lead, sorted, computed once on first use. */
function allScores(): number[] {
  sorted ??= ADDRESSES.flatMap((address) => {
    const { risk } = address;
    if (risk.rain === 0) return [];
    const { storm, drought } = extraHazards(address.key);
    const score = computeBuildingScore({
      flood: overallRisk(risk),
      heat: risk.heat ?? null,
      storm,
      drought,
      lead: null,
    });
    return score ? [knownPoints(score)] : [];
  }).sort((a, b) => a - b);
  return sorted;
}

/** Share (0-100) of the addresses with a strictly lower score, or null without any address. */
export function lessExposedShare(score: BuildingScore): number | null {
  const scores = allScores();
  if (scores.length === 0) return null;
  const value = knownPoints(score);
  // Binary search for the first score that is not lower.
  let low = 0;
  let high = scores.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (scores[middle] < value) low = middle + 1;
    else high = middle;
  }
  return Math.round((100 * low) / scores.length);
}
