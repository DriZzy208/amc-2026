import type { Risk, RiskLevel } from '@/shared/domain';

// Turns the sector scores into one headline level and short sentences a homeowner understands.

/** Overall flood risk: the worst of rain and river flood, one step up when the building sits in a basin. */
export function overallRisk(risk: Risk): RiskLevel {
  const worst = Math.max(risk.rain, risk.flood);
  return Math.min(5, risk.basin && worst > 0 ? worst + 1 : worst) as RiskLevel;
}

function rainSentence(level: RiskLevel): string {
  if (level >= 4) {
    return 'Lors des orages violents, les égouts du secteur débordent souvent : l’eau peut remonter par les drains du sous-sol.';
  }
  if (level >= 2) {
    return 'Lors des gros orages, les égouts du secteur peuvent déborder et refouler dans les sous-sols.';
  }
  return 'Les fortes pluies causent rarement des refoulements dans ce secteur.';
}

function floodSentence(level: RiskLevel): string | null {
  if (level === 0) return null;
  if (level >= 3) return 'La rivière peut sortir de son lit au printemps et atteindre ce bâtiment.';
  return 'Le bâtiment est près d’une zone où la rivière peut déborder lors des crues exceptionnelles.';
}

const BASIN_SENTENCE =
  'Le terrain est dans un creux où l’eau de ruissellement s’accumule, ce qui augmente le risque.';

/** Plain-language sentences explaining the score, most important first. */
export function explainRisk(risk: Risk): string[] {
  return [
    rainSentence(risk.rain),
    floodSentence(risk.flood),
    risk.basin ? BASIN_SENTENCE : null,
  ].filter((s): s is string => s !== null);
}
