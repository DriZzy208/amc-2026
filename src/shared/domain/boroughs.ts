import { LINKED_CITY_NAMES } from './linkedCities';
import type { CityBoroughId } from './types';

/** Display name of every borough and linked city, for the search results and the City tab. */
export const BOROUGH_NAMES: Record<CityBoroughId, string> = {
  'ahuntsic-cartierville': 'Ahuntsic-Cartierville',
  'plateau-mont-royal': 'Plateau-Mont-Royal',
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
