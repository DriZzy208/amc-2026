import { useQuery } from '@tanstack/react-query';

import { exampleApi } from './api';

// Query keys are prefixed with the feature name so features never collide in the cache.
const keys = {
  all: ['example'] as const,
  item: (id: string) => ['example', id] as const,
};

export function useItems() {
  return useQuery({ queryKey: keys.all, queryFn: exampleApi.list });
}

export function useItem(id: string) {
  return useQuery({ queryKey: keys.item(id), queryFn: () => exampleApi.get(id) });
}
