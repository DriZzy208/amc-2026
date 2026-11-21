import type { BoroughId, Sector } from '@/shared/domain';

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

/** City-wide figures shown above the map. */
export function cityTotals(sectors: Sector[]) {
  const atRisk = sectors.reduce((sum, sector) => sum + sector.buildingsAtRisk, 0);
  const protectedBuildings = sectors.reduce((sum, sector) => sum + sector.buildingsProtected, 0);
  return {
    atRisk,
    unprotected: atRisk - protectedBuildings,
    protectedShare: atRisk > 0 ? protectedBuildings / atRisk : 1,
  };
}

export function formatCount(value: number): string {
  return value.toLocaleString('fr-CA');
}
