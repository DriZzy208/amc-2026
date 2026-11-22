import { riskBand, type BoroughId, type Sector } from '@/shared/domain';

/** 'all', one of the three bands of riskBand(), or 'none' for sectors at risk level 0. */
export type RiskFilter = 'all' | 'danger' | 'warning' | 'success' | 'none';

export function matchesRiskFilter(sector: Sector, filter: RiskFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'none') return sector.rainRisk === 0;
  return sector.rainRisk > 0 && riskBand(sector.rainRisk) === filter;
}

/** Appends a 2-hex-digit alpha to a #RRGGBB theme color. */
export function withAlpha(hex: string, alpha: string): string {
  return `${hex}${alpha}`;
}

export const BOROUGH_NAMES: Record<BoroughId, string> = {
  'ahuntsic-cartierville': 'Ahuntsic-Cartierville',
  'plateau-mont-royal': 'Le Plateau-Mont-Royal',
  'saint-leonard': 'Saint-Léonard',
};

/** Buildings at risk with no known backflow valve: the priority metric for subsidy campaigns. */
export function unprotectedCount(sector: Sector): number {
  return sector.buildingsAtRisk - sector.buildingsProtected;
}

/** Share of at-risk buildings already protected, from 0 to 1. */
export function protectedShare(sector: Sector): number {
  return sector.buildingsAtRisk > 0 ? sector.buildingsProtected / sector.buildingsAtRisk : 1;
}

export function byPriority(sectors: Sector[]): Sector[] {
  return [...sectors].sort((a, b) => unprotectedCount(b) - unprotectedCount(a));
}

/** City-wide figure shown above the map. */
export function totalUnprotected(sectors: Sector[]): number {
  return sectors.reduce((sum, sector) => sum + unprotectedCount(sector), 0);
}

export function formatCount(value: number): string {
  return value.toLocaleString('fr-CA');
}
