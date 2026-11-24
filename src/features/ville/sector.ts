import {
  BOROUGH_NAMES as SHARED_BOROUGH_NAMES,
  isLinkedCity,
  type CityBoroughId,
  type Sector,
} from '@/shared/domain';
import { intlLocale } from '@/shared/i18n';

/** Appends a 2-hex-digit alpha to a #RRGGBB theme color. */
export function withAlpha(hex: string, alpha: string): string {
  return `${hex}${alpha}`;
}

/** Borough names of the City tab: the shared ones, with the Plateau under its full official name. */
export const BOROUGH_NAMES: Record<CityBoroughId, string> = {
  ...SHARED_BOROUGH_NAMES,
  'plateau-mont-royal': 'Le Plateau-Mont-Royal',
};

/** False for linked cities: the City's permits stop at its limits, so known valves are unknown there. */
export function hasPermitData(sector: Pick<Sector, 'borough'>): boolean {
  return !isLinkedCity(sector.borough);
}

/** Buildings at risk with no known backflow valve: the priority metric for subsidy campaigns. */
export function unprotectedCount(sector: Sector): number {
  return sector.buildingsAtRisk - sector.buildingsProtected;
}

/** Share of at-risk buildings already protected, from 0 to 1. */
export function protectedShare(sector: Sector): number {
  return sector.buildingsAtRisk > 0 ? sector.buildingsProtected / sector.buildingsAtRisk : 1;
}

export function formatCount(value: number): string {
  return value.toLocaleString(intlLocale());
}
