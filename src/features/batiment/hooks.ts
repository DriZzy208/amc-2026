import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { useMemo } from 'react';

// Carnet modules, not its index: the index also exports screens that import batiment (require cycle).
import { useWorks } from '@/features/carnet/hooks';
import type { Action, AddressKey } from '@/shared/domain';

import { buildActionChecklist, buildActionPlan } from './actionPlan';
import { getAddress, getBuilding, getPermits } from './api';
import { buildHistory } from './history';
import type { HistoryEntry } from './types';

const keys = {
  address: (key: AddressKey) => ['batiment', 'address', key] as const,
  building: (key: AddressKey) => ['batiment', 'building', key] as const,
  permits: (key: AddressKey) => ['batiment', 'permits', key] as const,
};

// The City's permits and assessment roll are updated weekly.
const CITY_DATA_STALE_TIME = 60 * 60 * 1000;

export function useAddress(key: AddressKey) {
  return useQuery({ queryKey: keys.address(key), queryFn: () => getAddress(key) });
}

export function useBuilding(key: AddressKey) {
  return useQuery({
    queryKey: keys.building(key),
    queryFn: () => getBuilding(key),
    staleTime: CITY_DATA_STALE_TIME,
  });
}

export function usePermits(key: AddressKey) {
  return useQuery({
    queryKey: keys.permits(key),
    queryFn: () => getPermits(key),
    staleTime: CITY_DATA_STALE_TIME,
  });
}

type DerivedResult<T> = {
  data: T | undefined;
  isPending: boolean;
  error: Error | null;
  refetch: () => void;
};

/** Loading, error and retry state of a value derived from several queries. */
function derivedFrom<T>(queries: UseQueryResult[], data: T | undefined): DerivedResult<T> {
  return {
    data,
    isPending: queries.some((q) => q.isPending),
    error: queries.find((q) => q.error)?.error ?? null,
    refetch: () => queries.forEach((q) => q.refetch()),
  };
}

/** Permits and declared works merged by date. */
export function useHistory(key: AddressKey): DerivedResult<HistoryEntry[]> {
  const permits = usePermits(key);
  const works = useWorks(key);
  const data = useMemo(
    () => (permits.data && works.data ? buildHistory(permits.data, works.data) : undefined),
    [permits.data, works.data],
  );
  return derivedFrom([permits, works], data);
}

/** The building's action plan; `data` stays undefined until every source is loaded. */
export function useActionPlan(key: AddressKey, includeCompleted = false): DerivedResult<Action[]> {
  return usePlan(key, includeCompleted);
}

export function useActionChecklist(key: AddressKey): DerivedResult<Action[]> {
  return usePlan(key, true);
}

function usePlan(key: AddressKey, includeCompleted: boolean): DerivedResult<Action[]> {
  const address = useAddress(key);
  const building = useBuilding(key);
  const permits = usePermits(key);
  const works = useWorks(key);
  const data = useMemo(
    () =>
      address.data && building.data && permits.data && works.data
        ? (includeCompleted ? buildActionChecklist : buildActionPlan)({
            risk: address.data.risk,
            building: building.data,
            permits: permits.data,
            works: works.data,
          })
        : undefined,
    [address.data, building.data, permits.data, works.data, includeCompleted],
  );
  return derivedFrom([address, building, permits, works], data);
}
