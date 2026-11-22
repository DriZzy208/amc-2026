import type { SubsidyId } from '@/shared/domain';

// Amounts and conditions as written on the official pages, read on 2026-11-22:
// - Rénoclimat – Adaptation (quebec.ca, updated 2026-10-13, in force since 2026-10-01)
// - RénoPlex, bloc 3 (montreal.ca: program updated 2026-06-19, amounts updated 2026-08-18)

export type SubsidyDetails = {
  amounts: { label: string; amount: string }[];
  conditions: string[];
};

export const SUBSIDY_DETAILS: Record<SubsidyId, SubsidyDetails> = {
  renoplex: {
    amounts: [
      { label: 'Clapet antiretour normalement fermé', amount: '90 $' },
      { label: 'Clapet sous une dalle existante', amount: '600 $ par clapet' },
    ],
    conditions: [
      'Demande d’au moins 500 $ au total, parmi 13 travaux contre les inondations.',
      'Bâtiment de 1 à 5 logements à Montréal.',
      'Valeur foncière d’au plus 3 860 $ par mètre carré.',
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
