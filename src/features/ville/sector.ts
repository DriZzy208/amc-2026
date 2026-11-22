import { isLinkedCity, LINKED_CITY_NAMES, type CityBoroughId, type Sector } from '@/shared/domain';

/** Appends a 2-hex-digit alpha to a #RRGGBB theme color. */
export function withAlpha(hex: string, alpha: string): string {
  return `${hex}${alpha}`;
}

export const BOROUGH_NAMES: Record<CityBoroughId, string> = {
  'ahuntsic-cartierville': 'Ahuntsic-Cartierville',
  'plateau-mont-royal': 'Le Plateau-Mont-Royal',
  'saint-leonard': 'Saint-Léonard',
  anjou: 'Anjou',
  'cote-des-neiges-notre-dame-de-grace': 'Côte-des-Neiges–Notre-Dame-de-Grâce',
  'l-ile-bizard-sainte-genevieve': 'L’Île-Bizard–Sainte-Geneviève',
  lachine: 'Lachine',
  lasalle: 'LaSalle',
  'le-sud-ouest': 'Le Sud-Ouest',
  'mercier-hochelaga-maisonneuve': 'Mercier–Hochelaga-Maisonneuve',
  'montreal-nord': 'Montréal-Nord',
  outremont: 'Outremont',
  'pierrefonds-roxboro': 'Pierrefonds-Roxboro',
  'riviere-des-prairies-pointe-aux-trembles': 'Rivière-des-Prairies–Pointe-aux-Trembles',
  'rosemont-la-petite-patrie': 'Rosemont–La Petite-Patrie',
  'saint-laurent': 'Saint-Laurent',
  verdun: 'Verdun',
  'ville-marie': 'Ville-Marie',
  'villeray-saint-michel-parc-extension': 'Villeray–Saint-Michel–Parc-Extension',
  ...LINKED_CITY_NAMES,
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
