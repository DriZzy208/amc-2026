import { brand } from '@/shared/brand';
import { isLinkedCity, type CityBoroughId, type Subsidy, type SubsidyId } from '@/shared/domain';
import { t } from '@/shared/i18n';

// Real programs, checked on 2026-11-22. Program names are official and stay in French,
// except the qualifier of the guided path.
const RENOPLEX_URL =
  'https://montreal.ca/programmes/renoplex-subventions-la-renovation-des-immeubles-de-1-5-logements';
const RENOCLIMAT_URL =
  'https://www.quebec.ca/habitation-territoire/chauffage-consommation-energie/aide-financiere-renovation-ecoenergetique/renoclimat/nouveautes-adaptation-inondations';

export const SUBSIDIES: Record<SubsidyId, Subsidy> = {
  renoplex: {
    id: 'renoplex',
    name: 'RénoPlex',
    provider: 'Ville de Montréal',
    get maxAmount() {
      return t('Selon les travaux (1 à 5 logements)', 'Depends on the work (1 to 5 units)');
    },
    url: RENOPLEX_URL,
  },
  'renoclimat-simple': {
    id: 'renoclimat-simple',
    name: 'Rénoclimat – Adaptation',
    provider: 'Gouvernement du Québec',
    get maxAmount() {
      return t(
        'Clapet 700 $, batardeau 800 $, pompe 1 000 $',
        'Valve $700, flood barrier $800, pump $1,000',
      );
    },
    url: RENOCLIMAT_URL,
  },
  'renoclimat-accompagne': {
    id: 'renoclimat-accompagne',
    get name() {
      return t(
        'Rénoclimat – Adaptation (parcours accompagné)',
        'Rénoclimat – Adaptation (guided path)',
      );
    },
    provider: 'Gouvernement du Québec',
    get maxAmount() {
      return t('Jusqu’à 35 000 $', 'Up to $35,000');
    },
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
