// Domain types shared by every feature.
// Frozen after the architecture merge: a change here goes through a small PR announced to the whole team.

import type { LinkedCityId } from './linkedCities';

export type BoroughId = 'ahuntsic-cartierville' | 'plateau-mont-royal' | 'saint-leonard';

/** Every borough or linked city an address or a sector can be in. */
export type CityBoroughId =
  | BoroughId
  | 'anjou'
  | 'cote-des-neiges-notre-dame-de-grace'
  | 'l-ile-bizard-sainte-genevieve'
  | 'lachine'
  | 'lasalle'
  | 'le-sud-ouest'
  | 'mercier-hochelaga-maisonneuve'
  | 'montreal-nord'
  | 'outremont'
  | 'pierrefonds-roxboro'
  | 'riviere-des-prairies-pointe-aux-trembles'
  | 'rosemont-la-petite-patrie'
  | 'saint-laurent'
  | 'verdun'
  | 'ville-marie'
  | 'villeray-saint-michel-parc-extension'
  | LinkedCityId;

/**
 * Stable join key across all datasets: "<civic>|<normalized street>", e.g. "3767|rue de mentana".
 * Outside the 3 original boroughs, a key shared by several boroughs ends with "|<borough>".
 */
export type AddressKey = string;

export type Address = {
  key: AddressKey;
  civic: string; // "3767" (first civic of a range)
  civicEnd?: string; // "3771", last civic when the building has a range
  street: string; // display form: "rue de Mentana"
  borough: CityBoroughId;
  lat: number;
  lng: number;
};

export type RiskLevel = 0 | 1 | 2 | 3 | 4 | 5; // from the City's 2025 vulnerability grid (Pluie_c5 / Crue_c5)

export type Risk = {
  rain: RiskLevel; // heavy rain
  flood: RiskLevel; // river flood (0 when not applicable)
  basin: boolean; // inside a runoff retention basin ("cuvette")
  heat?: RiskLevel; // heat wave vulnerability (Chal_c5), when the grid has it
};

export type AddressRecord = Address & { risk: Risk }; // one row of the embedded addresses.json

export type Building = {
  key: AddressKey;
  yearBuilt: number | null;
  floors: number | null;
  units: number | null;
  usage: string | null; // LIBELLE_UTILISATION
  matricule: string | null;
};

export type PermitCategory =
  'backflow' | 'drain' | 'foundation' | 'waterproofing' | 'roof' | 'other';

export type Permit = {
  id: string;
  date: string; // ISO date
  type: string; // description_type_demande
  description: string; // nature_travaux
  category: PermitCategory; // derived from keywords in description
};

export type WorkType =
  'backflow' | 'sump-pump' | 'barrier' | 'drain' | 'foundation' | 'roof' | 'other';

/** Work declared by the owner in the local record. */
export type Work = {
  id: string;
  key: AddressKey;
  type: WorkType;
  date: string; // ISO date
  note?: string;
  photoUri?: string; // local file uri
  createdAt: string;
};

export type Verification = 'declared' | 'permit-verified';

export type SubsidyId = 'renoplex' | 'renoclimat-simple' | 'renoclimat-accompagne';

export type Subsidy = {
  id: SubsidyId;
  name: string; // "Rénoclimat – Adaptation"
  provider: 'Ville de Montréal' | 'Gouvernement du Québec';
  maxAmount: string; // "Jusqu'à 700 $"
  url: string;
};

export type ActionId =
  'backflow-valve' | 'barrier' | 'sump-pump' | 'resilience-diagnosis' | 'drain-check';

export type Action = {
  id: ActionId;
  title: string; // "Installer un clapet antiretour"
  why: string; // one sentence tied to this building's risk
  estimatedCost: string;
  subsidies: SubsidyId[];
  workType: WorkType; // what to log in the record once done
};

export type Sector = {
  id: string;
  name: string;
  borough: CityBoroughId;
  rainRisk: RiskLevel; // dominant level
  buildingsAtRisk: number;
  buildingsProtected: number; // permit or declared backflow valve
  pastFloodCalls: number; // SIM "Inondation" interventions
};
