import type { RiskLevel } from '@/shared/domain';

import type { LeadStatus } from './leadStatus';

export type CriterionId = 'flood' | 'heat' | 'storm' | 'lead' | 'drought';

// Tune the formula here. Weights total 100 and flood stays the heaviest. Heat, storm and drought
// weigh less: the City's grid gives them per sector, so they barely tell two buildings apart.
export const SCORE_WEIGHTS: Record<CriterionId, number> = {
  flood: 60,
  lead: 15,
  heat: 10,
  storm: 10,
  drought: 5,
};
// Level 1 (Faible) adds nothing, level 5 adds the full weight: 25 points of subscore per step above 1.
const POINTS_PER_STEP = 25;
const BAND_WIDTH = 20;

export type ScoreInput = {
  /** Existing flood score (rain, river flood and basin). Basin is not counted a second time. */
  flood: RiskLevel | null;
  heat: RiskLevel | null;
  storm: RiskLevel | null;
  drought: RiskLevel | null;
  lead: LeadStatus | null;
};

export type ScoreCriterion = {
  id: CriterionId;
  weight: number;
  /** 0 to 100, or null when unknown. */
  subscore: number | null;
  /** Points added to the score, or null when unknown. */
  points: number | null;
};

export type BuildingScore = {
  /** Score if every unknown criterion turned out to carry no risk. */
  low: number;
  /** Score if every unknown criterion turned out to carry the highest risk. */
  high: number;
  /** Share of the weights backed by data, from 0 to 100. */
  coverage: number;
  criteria: ScoreCriterion[];
};

const levelSubscore = (level: RiskLevel | null) =>
  level === null ? null : Math.max(0, level - 1) * POINTS_PER_STEP;

/** A clear test is no risk and a positive one the highest. No conclusive test stays unknown. */
function leadSubscore(status: LeadStatus | null): number | null {
  if (status === 'clear') return 0;
  if (status === 'lead') return 100;
  return null;
}

/**
 * Exposure of the building to physical hazards, from 0 to 100. An unknown criterion widens the range
 * instead of counting as 0. Without the flood score, which carries the most weight, there is no score.
 */
export function computeBuildingScore(input: ScoreInput): BuildingScore | null {
  if (input.flood === null) return null;

  const subscores: Record<CriterionId, number | null> = {
    flood: levelSubscore(input.flood),
    heat: levelSubscore(input.heat),
    storm: levelSubscore(input.storm),
    lead: leadSubscore(input.lead),
    drought: levelSubscore(input.drought),
  };
  const criteria = (Object.keys(SCORE_WEIGHTS) as CriterionId[]).map((id) => {
    const weight = SCORE_WEIGHTS[id];
    const subscore = subscores[id];
    return { id, weight, subscore, points: subscore === null ? null : (weight * subscore) / 100 };
  });
  const low = criteria.reduce((total, item) => total + (item.points ?? 0), 0);
  const unknownWeight = criteria.reduce(
    (total, item) => total + (item.points === null ? item.weight : 0),
    0,
  );
  return { low, high: low + unknownWeight, coverage: 100 - unknownWeight, criteria };
}

/** Same five bands as the 0-5 scale: 1-20 Faible, up to 81-100 Très élevé. */
export function scoreLevel(score: number): RiskLevel {
  return Math.min(5, Math.max(1, Math.ceil(score / BAND_WIDTH))) as RiskLevel;
}
