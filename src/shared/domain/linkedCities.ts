// Independent cities of the island of Montréal. Their addresses, risk grid and assessment roll are
// in the City's open data, but its permits and its own subsidy programs stop at its limits.

/** `role` is the MUNICIPALITE code of the assessment roll. */
export const LINKED_CITIES = {
  'baie-d-urfe': { name: 'Baie-D’Urfé', role: '02' },
  beaconsfield: { name: 'Beaconsfield', role: '03' },
  'cote-saint-luc': { name: 'Côte-Saint-Luc', role: '04' },
  'dollard-des-ormeaux': { name: 'Dollard-Des Ormeaux', role: '05' },
  dorval: { name: 'Dorval', role: '06' },
  hampstead: { name: 'Hampstead', role: '07' },
  kirkland: { name: 'Kirkland', role: '10' },
  'mont-royal': { name: 'Mont-Royal', role: '13' },
  'montreal-est': { name: 'Montréal-Est', role: '14' },
  'montreal-ouest': { name: 'Montréal-Ouest', role: '15' },
  'pointe-claire': { name: 'Pointe-Claire', role: '20' },
  senneville: { name: 'Senneville', role: '22' },
  'sainte-anne-de-bellevue': { name: 'Sainte-Anne-de-Bellevue', role: '23' },
  westmount: { name: 'Westmount', role: '29' },
} as const;

export type LinkedCityId = keyof typeof LINKED_CITIES;

const CITY_OF_MONTREAL_ROLE = '50';

export const LINKED_CITY_NAMES = Object.fromEntries(
  Object.entries(LINKED_CITIES).map(([id, city]) => [id, city.name]),
) as Record<LinkedCityId, string>;

export function isLinkedCity(id: string): id is LinkedCityId {
  return Object.hasOwn(LINKED_CITIES, id);
}

/** MUNICIPALITE code of an address's borough or linked city in the assessment roll. */
export function roleMunicipality(id: string): string {
  return isLinkedCity(id) ? LINKED_CITIES[id].role : CITY_OF_MONTREAL_ROLE;
}
