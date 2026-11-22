import { ApiError, ckanSql, mock, RESOURCES, sqlString } from '@/shared/api';
import { USE_MOCKS } from '@/shared/config/data';
import { DEMO_BUILDINGS, DEMO_PERMITS, isAmbiguousAddress, loadAddress } from '@/shared/data';
import {
  bareAddressKey,
  parsePermitLocation,
  toAddressKey,
  type AddressKey,
  type AddressRecord,
  type Building,
  type Permit,
} from '@/shared/domain';

import { summarizeLeadTests, type LeadResult } from './leadStatus';
import { categorizePermit } from './permitCategory';
import type { AssessmentRow, BuildingSurfaces, LeadTestRow, PermitRow, SurfaceRow } from './types';

// "Résultats du dépistage des entrées de service en plomb" on donnees.montreal.ca.
const LEAD_RESOURCE = 'dd23658a-23d3-428e-adda-f76b62cbd144';

// Addresses are always local (embedded addresses.json). Building and permits come from
// donnees.montreal.ca when USE_MOCKS is false.
// The key has no accents but the City's data does, and ILIKE ignores case, not accents. So each query
// searches with the accented display street of addresses.json, then keeps only the rows whose key matches.

export async function getAddress(key: AddressKey): Promise<AddressRecord> {
  const address = await loadAddress(key);
  if (!address) throw new Error('Adresse introuvable');
  return address;
}

function emptyBuilding(key: AddressKey): Building {
  return { key, yearBuilt: null, floors: null, units: null, usage: null, matricule: null };
}

/** Parses a numeric string from the City's datasets; anything else becomes null. */
function toNumber(value: string | null): number | null {
  const n = Number(value);
  return value !== null && value.trim() !== '' && Number.isFinite(n) ? n : null;
}

const CITY_TIMEOUT_MS = 10_000;

/** Runs a query on the City's API; any failure becomes an error whose message states the cause in French. */
async function citySql<T>(sql: string): Promise<T[]> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error('Les données de la Ville ont mis trop de temps à répondre.')),
      CITY_TIMEOUT_MS,
    );
  });
  try {
    return await Promise.race([ckanSql<T>(sql), timeout]);
  } catch (error) {
    if (error instanceof ApiError && error.status >= 400) {
      throw new Error(
        `Le serveur de données de la Ville a répondu par une erreur (${error.status}).`,
      );
    }
    if (error instanceof ApiError) {
      throw new Error(`L’API de la Ville a refusé la requête : ${error.message}`);
    }
    if (error instanceof TypeError) {
      throw new Error('Pas de connexion Internet : impossible de joindre les données de la Ville.');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

/** Escapes LIKE wildcards found in the data. */
function likeText(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

/** LIKE pattern for a street. The City writes "rue de l' Église", with a space after the apostrophe. */
function streetPattern(street: string): string {
  return likeText(street).replace(/'\s*/g, "'%");
}

/** Key of an address written the City's way ("rue de l' Église  (MTL)"). */
function cityAddressKey(civic: string, street: string): AddressKey {
  return toAddressKey(civic, street.replace(/'\s+/g, "'"));
}

function getBuildingMock(key: AddressKey): Promise<Building> {
  return mock(DEMO_BUILDINGS[key] ?? emptyBuilding(key));
}

async function getBuildingLive(key: AddressKey): Promise<Building> {
  const address = await loadAddress(key);
  // The roll has no usable borough name: for a number and street found in several boroughs,
  // showing nothing is safer than showing another building.
  if (!address || isAmbiguousAddress(key)) return emptyBuilding(key);
  const rows = await citySql<AssessmentRow>(
    `SELECT "CIVIQUE_DEBUT", "NOM_RUE", "ANNEE_CONSTRUCTION", "ETAGE_HORS_SOL", "NOMBRE_LOGEMENT",
       "LIBELLE_UTILISATION", "MATRICULE83"
     FROM "${RESOURCES.assessment}"
     WHERE "CIVIQUE_DEBUT" = ${sqlString(address.civic)}
       AND "NOM_RUE" ILIKE ${sqlString(`${streetPattern(address.street)}%`)}
     ORDER BY "_id"`,
  );
  const matches = rows.filter((r) => cityAddressKey(r.CIVIQUE_DEBUT, r.NOM_RUE) === key);
  const row = matches[0];
  if (!row) return emptyBuilding(key);
  const year = toNumber(row.ANNEE_CONSTRUCTION);
  // A condominium has one row per unit: floors and matricule of one unit do not describe the building.
  const isSingleUnit = matches.length === 1;
  return {
    key,
    yearBuilt: year !== null && year <= new Date().getFullYear() ? year : null, // the roll uses 9999 for unknown
    floors: isSingleUnit ? toNumber(row.ETAGE_HORS_SOL) : null,
    units: isSingleUnit
      ? toNumber(row.NOMBRE_LOGEMENT)
      : matches.reduce((total, r) => total + (toNumber(r.NOMBRE_LOGEMENT) ?? 1), 0),
    usage: row.LIBELLE_UTILISATION,
    matricule: isSingleUnit ? row.MATRICULE83 : null,
  };
}

/** BoroughId of a permit's borough name ("Rosemont - La Petite-Patrie"). */
function permitBoroughId(name: string | null): string {
  return (name ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .replace(/^le-plateau/, 'plateau');
}

function getPermitsMock(key: AddressKey): Promise<Permit[]> {
  return mock(DEMO_PERMITS[key] ?? []);
}

async function getPermitsLive(key: AddressKey): Promise<Permit[]> {
  const address = await loadAddress(key);
  if (!address) return [];
  const bare = bareAddressKey(key);
  const ambiguous = isAmbiguousAddress(key);
  const pattern = `${likeText(address.civic)} %${streetPattern(address.street)}`;
  const rows = await citySql<PermitRow & { arrondissement: string | null }>(
    `SELECT no_demande, emplacement, arrondissement, date_emission, description_type_demande, nature_travaux
     FROM "${RESOURCES.permits}"
     WHERE emplacement ILIKE ${sqlString(pattern)} AND date_emission IS NOT NULL
     ORDER BY date_emission`,
  );
  return rows
    .filter((row) => {
      const location = parsePermitLocation(row.emplacement);
      if (location === null || cityAddressKey(location.civic, location.street) !== bare) return false;
      return !ambiguous || permitBoroughId(row.arrondissement) === address.borough;
    })
    .map((row) => ({
      id: row.no_demande,
      date: (row.date_emission ?? '').slice(0, 10),
      type: row.description_type_demande ?? '',
      description: row.nature_travaux ?? '',
      category: categorizePermit(row.nature_travaux ?? ''),
    }));
}

const positiveNumber = (value: string | null) => {
  const n = toNumber(value);
  return n !== null && n > 0 ? n : null;
};

// Surfaces and lead results always come from the City, even in demo mode: they have no fixtures,
// and an invented lead result on a real address would be misleading.
export async function getSurfaces(key: AddressKey): Promise<BuildingSurfaces> {
  const address = await loadAddress(key);
  if (!address || isAmbiguousAddress(key)) return { land: null, building: null };
  const rows = await citySql<SurfaceRow>(
    `SELECT "CIVIQUE_DEBUT", "NOM_RUE", "SUPERFICIE_TERRAIN", "SUPERFICIE_BATIMENT"
     FROM "${RESOURCES.assessment}"
     WHERE "CIVIQUE_DEBUT" = ${sqlString(address.civic)}
       AND "NOM_RUE" ILIKE ${sqlString(`${streetPattern(address.street)}%`)}
     ORDER BY "_id"`,
  );
  const matches = rows.filter((r) => cityAddressKey(r.CIVIQUE_DEBUT, r.NOM_RUE) === key);
  // In a condominium these are one unit's figures: showing them would misdescribe the building.
  if (matches.length !== 1) return { land: null, building: null };
  return {
    land: positiveNumber(matches[0].SUPERFICIE_TERRAIN),
    building: positiveNumber(matches[0].SUPERFICIE_BATIMENT),
  };
}

/** Rows naming several addresses ("Adresses multiples: …, etc.") cannot be tied to this one. */
function isLeadRowFor(row: LeadTestRow, key: AddressKey): boolean {
  const match = row.adresses.trim().match(/^(\d+[A-Za-z]?)(?:\s*-\s*\d+[A-Za-z]?)?\s+(.+)$/);
  return match !== null && cityAddressKey(match[1], match[2]) === key;
}

export async function getLeadResult(key: AddressKey): Promise<LeadResult> {
  const address = await loadAddress(key);
  if (!address || isAmbiguousAddress(key)) return summarizeLeadTests([]);
  const pattern = `${likeText(address.civic)}%${streetPattern(address.street)}`;
  const rows = await citySql<LeadTestRow>(
    `SELECT id_branchement, adresses, statut_resultat, date
     FROM "${LEAD_RESOURCE}"
     WHERE adresses ILIKE ${sqlString(pattern)}`,
  );
  return summarizeLeadTests(
    rows
      .filter((row) => isLeadRowFor(row, key))
      .map((row) => ({ branch: row.id_branchement, code: row.statut_resultat, date: row.date })),
  );
}

export const getBuilding = USE_MOCKS ? getBuildingMock : getBuildingLive;
export const getPermits = USE_MOCKS ? getPermitsMock : getPermitsLive;
