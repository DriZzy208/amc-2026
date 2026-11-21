import type { ColorName } from '@/shared/theme';

import type { RiskLevel } from './types';

// One wording and one color scale for risk levels, used by the building sheet and the City map.
const LABELS: Record<RiskLevel, string> = {
  0: 'Aucun',
  1: 'Faible',
  2: 'Modéré',
  3: 'Moyen',
  4: 'Élevé',
  5: 'Très élevé',
};

export function riskLabel(level: RiskLevel): string {
  return LABELS[level];
}

export function riskColor(level: RiskLevel): ColorName {
  if (level >= 4) return 'danger';
  if (level >= 2) return 'warning';
  return 'success';
}
