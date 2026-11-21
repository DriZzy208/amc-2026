import { mock } from '@/shared/api';
import { ADDRESSES, DEMO_ADDRESSES } from '@/shared/data';
import { normalizeStreet, type AddressRecord } from '@/shared/domain';

// Addresses ship with the app (assets/data/addresses.json), so there is no live variant:
// every function filters local data and only goes through mock() to keep async loading states.

// "3767 rue de mentana" for each address, built once so typing stays cheap.
const SEARCH_INDEX = ADDRESSES.map((address) => ({
  address,
  text: normalizeStreet(`${address.civic} ${address.street}`),
}));

/** Accent and case insensitive match on "<civic> <street>". An empty query returns nothing. */
export function searchAddresses(query: string, limit = 8): Promise<AddressRecord[]> {
  const needle = normalizeStreet(query);
  if (!needle) return mock([]);
  const results = SEARCH_INDEX.filter((entry) => entry.text.includes(needle))
    .slice(0, limit)
    .map((entry) => entry.address);
  return mock(results);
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
  return mock(nearest);
}

export function suggestedAddresses(): Promise<AddressRecord[]> {
  return mock(DEMO_ADDRESSES);
}
