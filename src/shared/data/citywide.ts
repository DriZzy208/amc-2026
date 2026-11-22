import raw from '@/assets/data/citywide/index.json';
import {
  bareAddressKey,
  civicMatchRank,
  isLinkedCity,
  matchesStreet,
  normalizeStreet,
  splitAddressKey,
  toAddressKey,
  type AddressKey,
  type AddressQuery,
  type AddressRecord,
  type CityBoroughId,
  type RiskLevel,
} from '@/shared/domain';

import { CITYWIDE_CONTEXT } from './citywideContextShards';
import { CITYWIDE_SHARDS } from './citywideShards';

// The 16 boroughs and 14 linked cities that addresses.json does not cover (scripts/data/build_citywide.py).
// addresses.json keeps its exact order because the generated hazard files depend on it, so these
// addresses live apart, one file per borough, decoded the first time a search or a key needs them.
// A key found in several boroughs gets its borough appended here: "1001|avenue 36e|lachine".
// Keys of Montréal never change for a linked city: only the linked city's key gets the suffix.

type CityBorough = {
  id: CityBoroughId;
  box: [minLat: number, minLng: number, maxLat: number, maxLng: number];
};
type CityIndex = {
  boroughs: CityBorough[];
  streets: (string | number)[][];
  ambiguous: string[];
  linkedAmbiguous: string[];
};
type ShardFile = { lat0: number; lng0: number; streets: string[]; rows: string };
type Shard = { records: AddressRecord[]; byStreet: Map<string, AddressRecord[]> };

const index = raw as unknown as CityIndex;
const AMBIGUOUS = new Set(index.ambiguous);
const LINKED_AMBIGUOUS = new Set(index.linkedAmbiguous);
const NO_HEAT = 6;
const MIN_STREET_QUERY = 3;
// Decoding a borough blocks the JS thread for a moment, so one search opens only a few new ones.
const MAX_NEW_SHARDS_PER_SEARCH = 4;
const MAX_NEW_SHARDS_WITH_CIVIC = 8; // A number is precise: worth looking further for it.
const MAX_SHARDS_FOR_GPS = 5;

const shards = new Map<CityBoroughId, Shard>();
const byKey = new Map<AddressKey, AddressRecord>();
const positionByKey = new Map<AddressKey, number>();

type StreetEntry = { text: string; boroughs: number[] };
let streetEntries: StreetEntry[] | null = null;

function streets(): StreetEntry[] {
  if (streetEntries) return streetEntries;
  const merged = new Map<string, Set<number>>();
  for (const [street, ...boroughs] of index.streets) {
    const text = normalizeStreet(street as string);
    const set = merged.get(text) ?? new Set<number>();
    (boroughs as number[]).forEach((borough) => set.add(borough));
    merged.set(text, set);
  }
  streetEntries = [...merged].map(([text, set]) => ({ text, boroughs: [...set] }));
  return streetEntries;
}

function decodeRisk(packed: number): AddressRecord['risk'] {
  const heat = Math.floor(packed / 72);
  const rest = packed % 72;
  return {
    rain: (rest % 6) as RiskLevel,
    flood: (Math.floor(rest / 6) % 6) as RiskLevel,
    basin: rest >= 36,
    ...(heat === NO_HEAT ? {} : { heat: heat as RiskLevel }),
  };
}

function loadShard(borough: CityBoroughId): Shard {
  const cached = shards.get(borough);
  if (cached) return cached;
  const file = CITYWIDE_SHARDS[borough]() as ShardFile;
  const shard: Shard = { records: [], byStreet: new Map() };
  for (const row of file.rows.split(';')) {
    const [streetIndex, civic, latDelta, lngDelta, risk, span] = row.split(',');
    const street = file.streets[Number(streetIndex)];
    const bare = toAddressKey(civic, street);
    const record: AddressRecord = {
      key: (isLinkedCity(borough) ? LINKED_AMBIGUOUS : AMBIGUOUS).has(bare)
        ? `${bare}|${borough}`
        : bare,
      civic,
      ...(span ? { civicEnd: String(Number(civic) + Number(span)) } : {}),
      street,
      borough,
      lat: Math.round((file.lat0 + Number(latDelta) / 1e5) * 1e5) / 1e5,
      lng: Math.round((file.lng0 + Number(lngDelta) / 1e5) * 1e5) / 1e5,
      risk: decodeRisk(Number(risk)),
    };
    positionByKey.set(record.key, shard.records.length);
    shard.records.push(record);
    byKey.set(record.key, record);
    const text = splitAddressKey(bare).street;
    const onStreet = shard.byStreet.get(text);
    if (onStreet) onStreet.push(record);
    else shard.byStreet.set(text, [record]);
  }
  shards.set(borough, shard);
  return shard;
}

/** An address of the 16 extra boroughs, if its borough is already decoded. */
export function findCityAddress(key: AddressKey): AddressRecord | undefined {
  return byKey.get(key);
}

/** An address of the 16 extra boroughs, decoding the files that can contain it. */
export function loadCityAddress(key: AddressKey): AddressRecord | undefined {
  const known = byKey.get(key);
  if (known) return known;
  const borough = key.split('|')[2];
  if (borough) {
    if (!CITYWIDE_SHARDS[borough]) return undefined;
    loadShard(borough as CityBoroughId);
    return byKey.get(key);
  }
  const { street } = splitAddressKey(key);
  const entry = streets().find((candidate) => candidate.text === street);
  for (const position of entry?.boroughs ?? []) {
    loadShard(index.boroughs[position].id);
    const found = byKey.get(key);
    if (found) return found;
  }
  return undefined;
}

type CityStat = { rate: number; level: 'higher' | 'similar' | 'lower' };

/** Generated context of one borough: one character per address, in the order of its shard. */
export type CityContextFile = {
  storm: string;
  drought: string;
  heat: string;
  canopy: string;
  quartierIndex: string;
  sites: string; // quarry (0 none, 1 near, 2 inside) + 3 if on the contaminated list, ? if not covered
  burglaryYears: [number, number];
  collisionYears: [number, number];
  quartiers: { name: string; burglary: CityStat; collision: CityStat }[];
};

/** Context file and row of an address of the 16 extra boroughs, or null for any other key. */
export function cityContextAt(key: AddressKey): { file: CityContextFile; position: number } | null {
  const address = loadCityAddress(key);
  const position = positionByKey.get(key);
  if (!address || position === undefined) return null;
  return { file: CITYWIDE_CONTEXT[address.borough]() as CityContextFile, position };
}

/** Every address of the extra files. For the data scripts: too heavy to call in the app. */
export function loadAllCityAddresses(): AddressRecord[] {
  return index.boroughs.flatMap(({ id }) => loadShard(id).records);
}

/** True when the same number and street exist in several boroughs, so a text match is not enough. */
export function isAmbiguousAddress(key: AddressKey): boolean {
  // A linked city's rows are told apart by their municipality code.
  const city = key.split('|')[2];
  if (city && isLinkedCity(city)) return false;
  return AMBIGUOUS.has(bareAddressKey(key));
}

/** Addresses of the extra boroughs for a parsed query. Needs part of a street name. */
export function searchCityAddresses(query: AddressQuery, limit: number): AddressRecord[] {
  if (query.tokens.join('').length < MIN_STREET_QUERY || limit <= 0) return [];
  const candidates = streets()
    .filter((entry) => matchesStreet(entry.text, query.tokens))
    .sort((a, b) => a.text.length - b.text.length);
  const results: { record: AddressRecord; rank: number }[] = [];
  let opened = 0;
  for (const entry of candidates) {
    for (const position of entry.boroughs) {
      const borough = index.boroughs[position].id;
      if (!shards.has(borough)) {
        if (opened >= (query.civic ? MAX_NEW_SHARDS_WITH_CIVIC : MAX_NEW_SHARDS_PER_SEARCH))
          continue;
        opened += 1;
      }
      for (const record of loadShard(borough).byStreet.get(entry.text) ?? []) {
        const rank = civicMatchRank(record, query.civic);
        if (rank === null) continue;
        results.push({ record, rank });
        // Without a number every match is equal, so the first ones are enough.
        if (!query.civic && results.length >= limit) return results.map((r) => r.record);
      }
    }
  }
  return results
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map((r) => r.record);
}

/** Closest address of the extra boroughs, reading only the boroughs next to the position. */
export function nearestCityAddress(lat: number, lng: number): AddressRecord | null {
  const cosLat = Math.cos((lat * Math.PI) / 180);
  const boxDistance = ({ box: [minLat, minLng, maxLat, maxLng] }: CityBorough) => {
    const dLat = Math.max(minLat - lat, 0, lat - maxLat);
    const dLng = Math.max(minLng - lng, 0, lng - maxLng) * cosLat;
    return dLat ** 2 + dLng ** 2;
  };
  // Boxes of neighbouring areas overlap: among those containing the point, closest center first.
  const centerDistance = ({ box: [minLat, minLng, maxLat, maxLng] }: CityBorough) =>
    ((minLat + maxLat) / 2 - lat) ** 2 + (((minLng + maxLng) / 2 - lng) * cosLat) ** 2;
  const ranked = [...index.boroughs].sort(
    (a, b) => boxDistance(a) - boxDistance(b) || centerDistance(a) - centerDistance(b),
  );
  const nearby = ranked.filter((borough, i) => i === 0 || boxDistance(borough) === 0);

  let best: AddressRecord | null = null;
  let bestDistance = Infinity;
  for (const borough of nearby.slice(0, MAX_SHARDS_FOR_GPS)) {
    for (const record of loadShard(borough.id).records) {
      const distance = ((record.lng - lng) * cosLat) ** 2 + (record.lat - lat) ** 2;
      if (distance < bestDistance) {
        best = record;
        bestDistance = distance;
      }
    }
  }
  return best;
}
