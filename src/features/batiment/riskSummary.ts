import type { Risk, RiskLevel } from '@/shared/domain';
import { t } from '@/shared/i18n';

// Turns the sector scores into one headline level and short sentences a homeowner understands.

// Heavy rain alone tops out at "Élevé": over half the addresses sit in the City's highest rain class,
// so "Très élevé" is kept for a second factor (river flood or basin) on top of it.
const RAIN_LEVELS: Record<RiskLevel, RiskLevel> = { 0: 0, 1: 1, 2: 2, 3: 2, 4: 3, 5: 4 };

/** Heavy rain risk on the app's scale: the City's rain class, capped at 4 (Élevé). */
export function rainLevel(rain: RiskLevel): RiskLevel {
  return RAIN_LEVELS[rain];
}

/**
 * Overall flood risk: the worst of rain (capped) and river flood, one step up when both add up
 * (river flood with real rain exposure) and one more when the building sits in a basin.
 */
export function overallRisk(risk: Risk): RiskLevel {
  const base = Math.max(rainLevel(risk.rain), risk.flood);
  if (base === 0) return 0;
  const combined = risk.flood >= 2 && risk.rain >= 3 ? 1 : 0;
  const basin = risk.basin ? 1 : 0;
  return Math.min(5, base + combined + basin) as RiskLevel;
}

function rainSentence(level: RiskLevel): string {
  if (level >= 4) {
    return t(
      'Lors des orages violents, les égouts du secteur débordent souvent : l’eau peut remonter par les drains du sous-sol.',
      'During violent storms, the area’s sewers often overflow: water can back up through basement drains.',
    );
  }
  if (level >= 2) {
    return t(
      'Lors des gros orages, les égouts du secteur peuvent déborder et refouler dans les sous-sols.',
      'During big storms, the area’s sewers can overflow and back up into basements.',
    );
  }
  return t(
    'Les fortes pluies causent rarement des refoulements dans ce secteur.',
    'Heavy rain rarely causes sewer backups in this area.',
  );
}

function floodSentence(level: RiskLevel): string | null {
  if (level === 0) return null;
  if (level >= 3)
    return t(
      'La rivière peut sortir de son lit au printemps et atteindre ce bâtiment.',
      'The river can overflow its banks in spring and reach this building.',
    );
  return t(
    'Le bâtiment est près d’une zone où la rivière peut déborder lors des crues exceptionnelles.',
    'The building is near an area where the river can overflow during exceptional floods.',
  );
}

const basinSentence = () =>
  t(
    'Le terrain est dans un creux où l’eau de ruissellement s’accumule, ce qui augmente le risque.',
    'The lot sits in a hollow where runoff water collects, which raises the risk.',
  );

/** Plain-language sentences explaining the score, most important first. */
export function explainRisk(risk: Risk): string[] {
  return [
    rainSentence(risk.rain),
    floodSentence(risk.flood),
    risk.basin ? basinSentence() : null,
  ].filter((s): s is string => s !== null);
}
