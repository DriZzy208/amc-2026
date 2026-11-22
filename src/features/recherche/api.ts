import { mock } from '@/shared/api';
import {
  ADDRESSES,
  applyCivicRanges,
  DEMO_ADDRESSES,
  nearestCityAddress,
  searchCityAddresses,
} from '@/shared/data';
import {
  civicMatchRank,
  matchesStreet,
  normalizeStreet,
  parseAddressQuery,
  type AddressRecord,
} from '@/shared/domain';

// Addresses ship with the app (addresses.json, plus one file per other borough), so there is no live variant:
// every function filters local data and only goes through mock() to keep async loading states.

/** Accent and case insensitive search: "5781 av Déom" also finds the building numbered 5779-81. */
export function searchAddresses(query: string, limit = 8): Promise<AddressRecord[]> {
  const parsed = parseAddressQuery(query);
  if (!parsed.civic && parsed.tokens.length === 0) return mock([]);
  applyCivicRanges();

  const streetMatches = new Map<string, boolean>();
  const scored: { address: AddressRecord; rank: number }[] = [];
  for (const address of ADDRESSES) {
    let matches = streetMatches.get(address.street);
    if (matches === undefined) {
      matches = matchesStreet(normalizeStreet(address.street), parsed.tokens);
      streetMatches.set(address.street, matches);
    }
    if (!matches) continue;
    const rank = civicMatchRank(address, parsed.civic);
    if (rank !== null) scored.push({ address, rank });
  }
  for (const address of searchCityAddresses(parsed, limit)) {
    scored.push({ address, rank: civicMatchRank(address, parsed.civic) ?? 2 });
  }
  return mock(
    scored
      .sort((a, b) => a.rank - b.rank)
      .slice(0, limit)
      .map((entry) => entry.address),
  );
}

/** Closest address to a GPS position, or null when there is no address at all. */
export function nearestAddress(lat: number, lng: number): Promise<AddressRecord | null> {
  // Equirectangular approximation: accurate enough at the scale of a city.
  const cosLat = Math.cos((lat * Math.PI) / 180);
  const distance = (a: AddressRecord) => ((a.lng - lng) * cosLat) ** 2 + (a.lat - lat) ** 2;
  const nearest = ADDRESSES.reduce<AddressRecord | null>(
    (best, a) => (best === null || distance(a) < distance(best) ? a : best),
    null,
  );
  const city = nearestCityAddress(lat, lng);
  if (!nearest || !city) return mock(nearest ?? city);
  return mock(distance(city) < distance(nearest) ? city : nearest);
}

/** Farther than this from the map's center, the picker says there is no address there. */
const MAX_PICK_DISTANCE_M = 60;
const METERS_PER_DEGREE = 111_320;

/** Address under the map picker's pin: the closest one, if it is close enough to mean that building. */
export async function addressAt(lat: number, lng: number): Promise<AddressRecord | null> {
  const address = await nearestAddress(lat, lng);
  if (!address) return null;
  const cosLat = Math.cos((lat * Math.PI) / 180);
  const meters = Math.hypot((address.lng - lng) * cosLat, address.lat - lat) * METERS_PER_DEGREE;
  return meters <= MAX_PICK_DISTANCE_M ? address : null;
}

export function suggestedAddresses(): Promise<AddressRecord[]> {
  return mock(DEMO_ADDRESSES);
}
