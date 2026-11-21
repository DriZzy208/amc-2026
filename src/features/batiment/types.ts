import type { Verification } from '@/shared/domain';

export type BuildingSection = 'summary' | 'history' | 'plan';

/** One row of the assessment roll (RESOURCES.assessment). Every value is a string in that dataset. */
export type AssessmentRow = {
  CIVIQUE_DEBUT: string;
  NOM_RUE: string; // "rue de Mentana  (MTL)"
  ANNEE_CONSTRUCTION: string | null;
  ETAGE_HORS_SOL: string | null;
  NOMBRE_LOGEMENT: string | null;
  LIBELLE_UTILISATION: string | null;
  MATRICULE83: string | null;
};

/** One row of the building permits dataset (RESOURCES.permits). */
export type PermitRow = {
  no_demande: string;
  emplacement: string; // "3767  rue de Mentana" (double space)
  date_emission: string | null;
  description_type_demande: string | null;
  nature_travaux: string | null;
};

/** A permit or a declared work, shown on the building's timeline. */
export type HistoryEntry = {
  id: string;
  date: string; // ISO date
  title: string;
  detail?: string;
  source: 'permit' | Verification;
};
