import { ckanSql, mock, RESOURCES, sqlString } from '@/shared/api';
import { USE_MOCKS } from '@/shared/config/data';
import { DEMO_BUILDINGS, DEMO_PERMITS, findAddress } from '@/shared/data';
import {
  splitAddressKey,
  type AddressKey,
  type AddressRecord,
  type Building,
  type Permit,
} from '@/shared/domain';

import { categorizePermit } from './permitCategory';
import type { AssessmentRow, PermitRow } from './types';

// Addresses are always local (embedded addresses.json). Building and permits come from
// donnees.montreal.ca when USE_MOCKS is false.
// The key stores the normalized street (lowercase, no accents). ILIKE handles case, not accents.
// TODO: match accented street names ("rue de l'église" vs "rue de l'Église"), e.g. with unaccent() if CKAN allows it.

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

function getBuildingMock(key: AddressKey): Promise<Building> {
  return mock(DEMO_BUILDINGS[key] ?? emptyBuilding(key));
}

async function getBuildingLive(key: AddressKey): Promise<Building> {
  const { civic, street } = splitAddressKey(key);
  const [row] = await ckanSql<AssessmentRow>(
    `SELECT "ANNEE_CONSTRUCTION", "ETAGE_HORS_SOL", "NOMBRE_LOGEMENT", "LIBELLE_UTILISATION", "MATRICULE83"
     FROM "${RESOURCES.assessment}"
     WHERE "CIVIQUE_DEBUT" = ${sqlString(civic)} AND "NOM_RUE" ILIKE ${sqlString(`${street}%`)}
     LIMIT 1`,
  );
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
  const { civic, street } = splitAddressKey(key);
  const rows = await ckanSql<PermitRow>(
    `SELECT no_demande, date_emission, description_type_demande, nature_travaux
     FROM "${RESOURCES.permits}"
     WHERE emplacement ILIKE ${sqlString(`${civic} %${street}`)}
     ORDER BY date_emission`,
  );
  return rows.map((row) => ({
    id: row.no_demande,
    date: (row.date_emission ?? '').slice(0, 10),
    type: row.description_type_demande ?? '',
    description: row.nature_travaux ?? '',
    category: categorizePermit(row.nature_travaux ?? ''),
  }));
}

export const getBuilding = USE_MOCKS ? getBuildingMock : getBuildingLive;
export const getPermits = USE_MOCKS ? getPermitsMock : getPermitsLive;
