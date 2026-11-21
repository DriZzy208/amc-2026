import { riskColor, type RiskLevel } from '@/shared/domain';
import { palette } from '@/shared/theme';

// The City screen is always dark, like a transit map: the colored sectors carry the page.
export const CITY = palette.dark;

function channels(hex: string): number[] {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
}

/** Blends a #RRGGBB color into the page background. `amount` is the share of color, 0 to 1. */
function onBackground(hex: string, amount: number): string {
  const base = channels(CITY.background);
  const mixed = channels(hex).map((value, index) =>
    Math.round(value * amount + base[index] * (1 - amount)),
  );
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

/** Bright ink for text, and the deep blocks of the same hue behind it. */
export function riskTone(level: RiskLevel) {
  const ink = CITY[riskColor(level)];
  return {
    ink,
    block: onBackground(ink, 0.22),
    blockPressed: onBackground(ink, 0.32),
    blockSelected: onBackground(ink, 0.44),
  };
}
