import { t, type Localized } from '@/shared/i18n';
import type { ColorName } from '@/shared/theme';

import type { RiskLevel } from './types';

// One wording and one color scale for risk levels, used by the building sheet and the City map.
// Always show the number, the word and the color together.
const LABELS: Record<RiskLevel, Localized> = {
  0: { fr: 'Aucun', en: 'None' },
  1: { fr: 'Faible', en: 'Low' },
  2: { fr: 'Modéré', en: 'Moderate' },
  3: { fr: 'Moyen', en: 'Medium' },
  4: { fr: 'Élevé', en: 'High' },
  5: { fr: 'Très élevé', en: 'Very high' },
};

// Text drawn on top of a risk color: white on the deep tones, dark ink on the light ones.
const ON_COLORS: Record<RiskLevel, ColorName> = {
  0: 'riskInkLight',
  1: 'riskInkLight',
  2: 'riskInkDark',
  3: 'riskInkDark',
  4: 'riskInkLight',
  5: 'riskInkLight',
};

export function riskLabel(level: RiskLevel): string {
  return t(LABELS[level]);
}

/** Fixed risk color (risk0 to risk5), the same for every brand. */
export function riskColor(level: RiskLevel): ColorName {
  return `risk${level}`;
}

/** Color of text or icons placed on riskColor(level). */
export function riskOnColor(level: RiskLevel): ColorName {
  return ON_COLORS[level];
}

/** Three broad bands (low, medium, high), for filters that group levels. */
export function riskBand(level: RiskLevel): 'success' | 'warning' | 'danger' {
  if (level >= 4) return 'danger';
  if (level >= 2) return 'warning';
  return 'success';
}
