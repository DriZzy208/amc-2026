import { ApiError, ckanSql, mock, RESOURCES, sqlString } from '@/shared/api';
import { USE_MOCKS } from '@/shared/config/data';
import { DEMO_BUILDINGS, DEMO_PERMITS, findAddress } from '@/shared/data';
import {
  parsePermitLocation,
  toAddressKey,
  type AddressKey,
  type AddressRecord,
  type Building,
  type Permit,
} from '@/shared/domain';

import { categorizePermit } from './permitCategory';
import type { AssessmentRow, PermitRow } from './types';

// Addresses are always local (embedded addresses.json). Building and permits come from
// donnees.montreal.ca when USE_MOCKS is false.
// The key has no accents but the City's data does, and ILIKE ignores case, not accents. So each query
// searches with the accented display street of addresses.json, then keeps only the rows whose key matches.

export async function getAddress(key: AddressKey): Promise<AddressRecord> {
  const address = findAddress(key);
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
  const address = findAddress(key);
  if (!address) return emptyBuilding(key);
  const rows = await citySql<AssessmentRow>(
    `SELECT "CIVIQUE_DEBUT", "NOM_RUE", "ANNEE_CONSTRUCTION", "ETAGE_HORS_SOL", "NOMBRE_LOGEMENT",
       "LIBELLE_UTILISATION", "MATRICULE83"
     FROM "${RESOURCES.assessment}"
     WHERE "CIVIQUE_DEBUT" = ${sqlString(address.civic)}
       AND "NOM_RUE" ILIKE ${sqlString(`${streetPattern(address.street)}%`)}
     ORDER BY "_id"`,
  );
  const row = rows.find((r) => cityAddressKey(r.CIVIQUE_DEBUT, r.NOM_RUE) === key);
  if (!row) return emptyBuilding(key);
  const year = toNumber(row.ANNEE_CONSTRUCTION);
  return {
    key,
    yearBuilt: year !== null && year <= new Date().getFullYear() ? year : null, // the roll uses 9999 for unknown
    floors: toNumber(row.ETAGE_HORS_SOL),
    units: toNumber(row.NOMBRE_LOGEMENT),
    usage: row.LIBELLE_UTILISATION,
    matricule: row.MATRICULE83,
  };
}

function getPermitsMock(key: AddressKey): Promise<Permit[]> {
  return mock(DEMO_PERMITS[key] ?? []);
}

async function getPermitsLive(key: AddressKey): Promise<Permit[]> {
  const address = findAddress(key);
  if (!address) return [];
  const pattern = `${likeText(address.civic)} %${streetPattern(address.street)}`;
  const rows = await citySql<PermitRow>(
    `SELECT no_demande, emplacement, date_emission, description_type_demande, nature_travaux
     FROM "${RESOURCES.permits}"
     WHERE emplacement ILIKE ${sqlString(pattern)} AND date_emission IS NOT NULL
     ORDER BY date_emission`,
  );
  return rows
    .filter((row) => {
      const location = parsePermitLocation(row.emplacement);
      return location !== null && cityAddressKey(location.civic, location.street) === key;
    })
    .map((row) => ({
      id: row.no_demande,
      date: (row.date_emission ?? '').slice(0, 10),
      type: row.description_type_demande ?? '',
      description: row.nature_travaux ?? '',
      category: categorizePermit(row.nature_travaux ?? ''),
    }));
}

export const getBuilding = USE_MOCKS ? getBuildingMock : getBuildingLive;
export const getPermits = USE_MOCKS ? getPermitsMock : getPermitsLive;
