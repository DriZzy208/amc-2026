import { ApiError, ckanSql, mock, RESOURCES, sqlString } from '@/shared/api';
import { USE_MOCKS } from '@/shared/config/data';
import { DEMO_BUILDINGS, DEMO_PERMITS, isAmbiguousAddress, loadAddress } from '@/shared/data';
import { t } from '@/shared/i18n';
import {
  bareAddressKey,
  isLinkedCity,
  normalizeStreet,
  parsePermitLocation,
  roleMunicipality,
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
  if (!address) throw new Error(t('Adresse introuvable', 'Address not found'));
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

/** Runs a query on the City's API; any failure becomes an error whose message states the cause. */
async function citySql<T>(sql: string): Promise<T[]> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  // Cancels the request once it is given up on, so a slow answer does not keep downloading.
  const controller = new AbortController();
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () =>
        reject(
          new Error(
            t(
              'Les données de la Ville ont mis trop de temps à répondre.',
              'The City’s data took too long to respond.',
            ),
          ),
        ),
      CITY_TIMEOUT_MS,
    );
  });
  try {
    return await Promise.race([ckanSql<T>(sql, controller.signal), timeout]);
  } catch (error) {
    if (error instanceof ApiError && error.status >= 400) {
      throw new Error(
        t(
          `Le serveur de données de la Ville a répondu par une erreur (${error.status}).`,
          `The City’s data server returned an error (${error.status}).`,
        ),
      );
    }
    if (error instanceof ApiError) {
      throw new Error(
        t(
          `L’API de la Ville a refusé la requête : ${error.message}`,
          `The City’s API rejected the request: ${error.message}`,
        ),
      );
    }
    if (error instanceof TypeError) {
      throw new Error(
        t(
          'Pas de connexion Internet : impossible de joindre les données de la Ville.',
          'No internet connection: cannot reach the City’s data.',
        ),
      );
    }
    // A body that is not JSON (a Wi-Fi login page, a proxy error): the raw parser message is in English.
    if (error instanceof SyntaxError) {
      throw new Error(
        t(
          'Les données de la Ville sont illisibles pour le moment. Réessayez plus tard.',
          'The City’s data cannot be read right now. Try again later.',
        ),
      );
    }
    throw error;
  } finally {
    clearTimeout(timer);
    controller.abort();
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

// Linked cities write their streets differently in the roll ("Acadia Drive" for "allée Acadia").
const STREET_WORDS = new Set(
  'allee avenue boulevard carre cercle chemin cours court crescent croissant circle d de des drive du impasse l la lane le les montee passage place promenade road route rue ruelle street terrace terrasse way'.split(
    ' ',
  ),
);

function streetNameWords(street: string): string[] {
  return normalizeStreet(street)
    .split(/[\s'’-]+/)
    .filter((word) => word && !STREET_WORDS.has(word));
}

/** WHERE clause of an address in the assessment roll, inside its own municipality. */
function roleWhere(address: AddressRecord): string {
  let pattern = `${streetPattern(address.street)}%`;
  if (isLinkedCity(address.borough)) {
    const words = address.street
      .split(/[\s'’-]+/)
      .filter((word) => streetNameWords(word).length > 0)
      .sort((a, b) => b.length - a.length);
    pattern = `%${likeText(words[0] ?? address.street)}%`;
  }
  return `"CIVIQUE_DEBUT" = ${sqlString(address.civic)}
       AND "MUNICIPALITE" = ${sqlString(roleMunicipality(address.borough))}
       AND "NOM_RUE" ILIKE ${sqlString(pattern)}`;
}

/** Roll rows of this address. In a linked city, two streets sharing a name match nothing. */
function roleMatches<T extends { CIVIQUE_DEBUT: string; NOM_RUE: string }>(
  rows: T[],
  address: AddressRecord,
): T[] {
  if (!isLinkedCity(address.borough)) {
    const bare = bareAddressKey(address.key);
    return rows.filter((row) => cityAddressKey(row.CIVIQUE_DEBUT, row.NOM_RUE) === bare);
  }
  const name = streetNameWords(address.street).join(' ');
  const same = rows.filter((row) => streetNameWords(row.NOM_RUE).join(' ') === name);
  return new Set(same.map((row) => normalizeStreet(row.NOM_RUE))).size === 1 ? same : [];
}

// The building's figures and its areas come from the same rows of the roll, and the sheet asks for
// both at once: one request in flight serves the two. Forgotten once it settles, so a later refetch
// or a retry asks the City again.
const roleRequests = new Map<AddressKey, Promise<(AssessmentRow & SurfaceRow)[]>>();

function roleRows(address: AddressRecord): Promise<(AssessmentRow & SurfaceRow)[]> {
  const pending = roleRequests.get(address.key);
  if (pending) return pending;
  const request = citySql<AssessmentRow & SurfaceRow>(
    `SELECT "CIVIQUE_DEBUT", "NOM_RUE", "ANNEE_CONSTRUCTION", "ETAGE_HORS_SOL", "NOMBRE_LOGEMENT",
       "LIBELLE_UTILISATION", "MATRICULE83", "SUPERFICIE_TERRAIN", "SUPERFICIE_BATIMENT"
     FROM "${RESOURCES.assessment}"
     WHERE ${roleWhere(address)}
     ORDER BY "_id"`,
  ).then((rows) => roleMatches(rows, address));
  roleRequests.set(address.key, request);
  const forget = () => roleRequests.delete(address.key);
  request.then(forget, forget);
  return request;
}

function getBuildingMock(key: AddressKey): Promise<Building> {
  return mock(DEMO_BUILDINGS[key] ?? emptyBuilding(key));
}

async function getBuildingLive(key: AddressKey): Promise<Building> {
  const address = await loadAddress(key);
  // The roll has no usable borough name: for a number and street found in several boroughs,
  // showing nothing is safer than showing another building.
  if (!address || isAmbiguousAddress(key)) return emptyBuilding(key);
  const matches = await roleRows(address);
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
  // The permits dataset stops at the City's limits.
  if (!address || isLinkedCity(address.borough)) return [];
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
      if (location === null || cityAddressKey(location.civic, location.street) !== bare)
        return false;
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
  const matches = await roleRows(address);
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
  // No published lead result for the linked cities: "not evaluated", never "no lead".
  if (!address || isLinkedCity(address.borough) || isAmbiguousAddress(key)) {
    return summarizeLeadTests([]);
  }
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

/** Live data, or the saved copy of a demo address when the City's API cannot be reached. */
async function withDemoFallback<T>(load: () => Promise<T>, demo: T | undefined): Promise<T> {
  try {
    return await load();
  } catch (error) {
    if (demo !== undefined) return demo;
    throw error;
  }
}

export const getBuilding = USE_MOCKS
  ? getBuildingMock
  : (key: AddressKey) => withDemoFallback(() => getBuildingLive(key), DEMO_BUILDINGS[key]);
export const getPermits = USE_MOCKS
  ? getPermitsMock
  : (key: AddressKey) =>
      withDemoFallback(
        () => getPermitsLive(key),
        DEMO_BUILDINGS[key] ? (DEMO_PERMITS[key] ?? []) : undefined,
      );
