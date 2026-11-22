import { brand } from '@/shared/brand';
import { isLinkedCity, type CityBoroughId, type Subsidy, type SubsidyId } from '@/shared/domain';

// Real programs, checked on 2026-11-21 (see docs/PRODUCT.md).
const RENOPLEX_URL =
  'https://montreal.ca/communiques-de-presse/loger-la-ville-de-montreal-bonifie-son-programme-renoplex-pour-aider-les-proprietaires-adapter-leur';
const RENOCLIMAT_URL =
  'https://www.quebec.ca/habitation-territoire/chauffage-consommation-energie/aide-financiere-renovation-ecoenergetique/renoclimat/nouveautes-adaptation-inondations';

export const SUBSIDIES: Record<SubsidyId, Subsidy> = {
  renoplex: {
    id: 'renoplex',
    name: 'RénoPlex',
    provider: 'Ville de Montréal',
    maxAmount: 'Selon les travaux (1 à 5 logements)',
    url: RENOPLEX_URL,
  },
  'renoclimat-simple': {
    id: 'renoclimat-simple',
    name: 'Rénoclimat – Adaptation (parcours simplifié)',
    provider: 'Gouvernement du Québec',
    maxAmount: 'Clapet 700 $, batardeau 800 $, pompe 1 000 $',
    url: RENOCLIMAT_URL,
  },
  'renoclimat-accompagne': {
    id: 'renoclimat-accompagne',
    name: 'Rénoclimat – Adaptation (parcours accompagné)',
    provider: 'Gouvernement du Québec',
    maxAmount: 'Jusqu’à 35 000 $',
    url: RENOCLIMAT_URL,
  },
};

export function getSubsidy(id: SubsidyId): Subsidy {
  return SUBSIDIES[id];
}

/** Québec-wide programs, offered whatever the brand. */
export const COMMON_PROGRAMS: SubsidyId[] = ['renoclimat-simple', 'renoclimat-accompagne'];

/** Programs available in the app: the common ones plus those of the active brand. */
export function availablePrograms(): SubsidyId[] {
  return [...COMMON_PROGRAMS, ...brand.programs];
}

export function isProgramAvailable(id: SubsidyId, borough?: CityBoroughId): boolean {
  // A City of Montréal program does not apply in an independent city of the island.
  if (borough && isLinkedCity(borough) && SUBSIDIES[id].provider === 'Ville de Montréal')
    return false;
  return availablePrograms().includes(id);
}
