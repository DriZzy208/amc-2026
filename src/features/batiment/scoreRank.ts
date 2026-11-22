import rawCityCounts from '@/assets/data/citywide/scoreCounts.json';
import { ADDRESSES } from '@/shared/data';

import { addressScoreWithoutLead, pointsWithoutLead } from './addressRisk';
import type { BuildingScore } from './buildingScore';

// Puts a score in context: the share of the app's addresses that are less exposed. Lead is left out on
// both sides, since it is only known after a request per address.

// Scores of the addresses outside addresses.json, as [score, count]: too many to compute on the phone.
const CITY_COUNTS = rawCityCounts as [number, number][];
const CITY_TOTAL = CITY_COUNTS.reduce((total, [, count]) => total + count, 0);

let sorted: number[] | null = null;

/** Scores of every address without lead, sorted, computed once on first use. */
function allScores(): number[] {
  sorted ??= ADDRESSES.flatMap((address) => {
    const score = addressScoreWithoutLead(address);
    return score === null ? [] : [score];
  }).sort((a, b) => a - b);
  return sorted;
}

/** Share (0-100) of the addresses with a strictly lower score, or null without any address. */
export function lessExposedShare(score: BuildingScore): number | null {
  const scores = allScores();
  const total = scores.length + CITY_TOTAL;
  if (total === 0) return null;
  const value = pointsWithoutLead(score);
  // Binary search for the first score that is not lower.
  let low = 0;
  let high = scores.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (scores[middle] < value) low = middle + 1;
    else high = middle;
  }
  const cityLower = CITY_COUNTS.reduce(
    (lower, [cityScore, count]) => (cityScore < value ? lower + count : lower),
    0,
  );
  return Math.round((100 * (low + cityLower)) / total);
}
