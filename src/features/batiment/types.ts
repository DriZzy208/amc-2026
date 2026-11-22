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

/** Areas from the assessment roll, in m². The frozen `Building` type stays unchanged. */
export type BuildingSurfaces = { land: number | null; building: number | null };

export type SurfaceRow = {
  CIVIQUE_DEBUT: string;
  NOM_RUE: string;
  SUPERFICIE_TERRAIN: string | null;
  SUPERFICIE_BATIMENT: string | null;
};

/** One row of the City's lead screening results. */
export type LeadTestRow = {
  id_branchement: string;
  adresses: string; // "3767 rue de Mentana", "4188-4190 boulevard…" or "Adresses multiples: …"
  statut_resultat: string;
  date: string;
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
