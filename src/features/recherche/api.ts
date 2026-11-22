import { mock } from '@/shared/api';
import { ADDRESSES, DEMO_ADDRESSES, nearestCityAddress, searchCityAddresses } from '@/shared/data';
import { normalizeStreet, type AddressRecord } from '@/shared/domain';

// Addresses ship with the app (addresses.json, plus one file per other borough), so there is no live variant:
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
  return mock([...results, ...searchCityAddresses(needle, limit - results.length)]);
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

export function suggestedAddresses(): Promise<AddressRecord[]> {
  return mock(DEMO_ADDRESSES);
}
