import type { SubsidyId } from '@/shared/domain';

// Amounts and conditions as written on the official pages, read on 2026-11-21:
// - Rénoclimat – Adaptation (quebec.ca, updated 2026-10-13, in force since 2026-10-01)
// - RénoPlex (montreal.ca press release of 2024-06-05; no per-measure amount published there)

export type SubsidyDetails = {
  amounts: { label: string; amount: string }[];
  conditions: string[];
};

export const SUBSIDY_DETAILS: Record<SubsidyId, SubsidyDetails> = {
  renoplex: {
    amounts: [
      {
        label: 'Travaux contre les inondations (11 types, dont le clapet)',
        amount: 'Au moins 500 $',
      },
    ],
    conditions: [
      'Bâtiment de 1 à 5 logements à Montréal.',
      'Valeur foncière sous 3 476 $ par mètre carré.',
    ],
  },
  'renoclimat-simple': {
    amounts: [
      { label: 'Clapet antiretour', amount: 'Jusqu’à 700 $' },
      { label: 'Batardeau amovible', amount: 'Jusqu’à 800 $' },
      { label: 'Pompe submersible avec batterie', amount: 'Jusqu’à 1 000 $' },
    ],
    conditions: [
      'Résidence principale ou immeuble à logements multiples.',
      'Travaux faits après le 1er octobre 2026 par un entrepreneur licencié RBQ.',
      'Attestation de conformité signée par l’entrepreneur et factures à fournir.',
    ],
  },
  'renoclimat-accompagne': {
    amounts: [
      { label: 'Diagnostic de résilience (obligatoire)', amount: 'Jusqu’à 1 000 $' },
      { label: 'Protection des fondations', amount: 'Jusqu’à 35 000 $ ou 75 % des dépenses' },
    ],
    conditions: [
      'Habitation en zone inondable (à vérifier sur zonesinondables.mrnf.gouv.qc.ca).',
      'Travaux faits après le 1er octobre 2026 par un entrepreneur licencié RBQ.',
    ],
  },
};
