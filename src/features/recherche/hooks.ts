import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Location from 'expo-location';

import type { AddressKey, AddressRecord } from '@/shared/domain';

import {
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
  history: ['recherche', 'history'] as const,
};

export function useAddressSearch(query: string) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: keys.search(trimmed),
    queryFn: () => searchAddresses(trimmed),
    enabled: trimmed.length >= MIN_QUERY_LENGTH,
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
      if (!granted) throw new Error('Autorisez la localisation pour trouver votre maison.');
      const { coords } = await Location.getCurrentPositionAsync();
      return nearestAddress(coords.latitude, coords.longitude);
    },
  });
}
