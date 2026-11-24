import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Location from 'expo-location';

import type { AddressKey, AddressRecord } from '@/shared/domain';
import { t } from '@/shared/i18n';

import {
  addressAt,
  addToHistory,
  nearestAddress,
  removeFromHistory,
  searchAddresses,
  searchHistory,
} from './api';

/** Below this many characters the screen shows the search history instead of searching. */
export const MIN_QUERY_LENGTH = 2;

const keys = {
  search: (query: string) => ['recherche', 'search', query] as const,
  at: (lat: number, lng: number) => ['recherche', 'at', lat, lng] as const,
  history: ['recherche', 'history'] as const,
};

// About 1 m: small moves of the map reuse the same lookup.
const roundCoord = (value: number) => Math.round(value * 1e5) / 1e5;

export function useAddressSearch(query: string) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: keys.search(trimmed),
    queryFn: () => searchAddresses(trimmed),
    enabled: trimmed.length >= MIN_QUERY_LENGTH,
    placeholderData: keepPreviousData,
  });
}

/** Address under the map picker's pin, null when no address is close enough. Waits for a position. */
export function useAddressAt(position: { latitude: number; longitude: number } | null) {
  const lat = position ? roundCoord(position.latitude) : 0;
  const lng = position ? roundCoord(position.longitude) : 0;
  return useQuery({
    queryKey: keys.at(lat, lng),
    queryFn: () => addressAt(lat, lng),
    enabled: position !== null,
    placeholderData: keepPreviousData,
  });
}

export function useSearchHistory() {
  return useQuery({ queryKey: keys.history, queryFn: searchHistory });
}

export function useAddToHistory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (address: AddressRecord) => addToHistory(address),
    onSettled: () => queryClient.invalidateQueries({ queryKey: keys.history }),
  });
}

export function useRemoveFromHistory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (key: AddressKey) => removeFromHistory(key),
    onSettled: () => queryClient.invalidateQueries({ queryKey: keys.history }),
  });
}

/** Asks for the location permission, reads the GPS position and returns the closest address. */
export function useNearestAddress() {
  return useMutation({
    mutationFn: async () => {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted)
        throw new Error(
          t(
            'Autorisez la localisation pour trouver votre maison.',
            'Allow location access to find your home.',
          ),
        );
      const { coords } = await Location.getCurrentPositionAsync();
      return nearestAddress(coords.latitude, coords.longitude);
    },
  });
}
