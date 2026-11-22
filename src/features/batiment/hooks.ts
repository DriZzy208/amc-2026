import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { useMemo } from 'react';

// Carnet modules, not its index: the index also exports screens that import batiment (require cycle).
import { useWorks } from '@/features/carnet/hooks';
import type { Action, AddressKey, AddressRecord } from '@/shared/domain';

import { buildActionChecklist, buildActionPlan } from './actionPlan';
import { getAddress, getBuilding, getLeadResult, getPermits, getSurfaces } from './api';
import { computeBuildingScore } from './buildingScore';
import { extraHazards } from './climateHazards';
import { buildHistory } from './history';
import { localContext } from './localContext';
import { overallRisk } from './riskSummary';
import { siteFlags } from './siteFlags';
import type { HistoryEntry } from './types';

const keys = {
  address: (key: AddressKey) => ['batiment', 'address', key] as const,
  building: (key: AddressKey) => ['batiment', 'building', key] as const,
  permits: (key: AddressKey) => ['batiment', 'permits', key] as const,
  surfaces: (key: AddressKey) => ['batiment', 'surfaces', key] as const,
  lead: (key: AddressKey) => ['batiment', 'lead', key] as const,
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

export function useSurfaces(key: AddressKey) {
  return useQuery({
    queryKey: keys.surfaces(key),
    queryFn: () => getSurfaces(key),
    staleTime: CITY_DATA_STALE_TIME,
  });
}

export function useLeadResult(key: AddressKey) {
  return useQuery({
    queryKey: keys.lead(key),
    queryFn: () => getLeadResult(key),
    staleTime: CITY_DATA_STALE_TIME,
  });
}

/** Overall score of the building. Stays usable while the lead result loads or if it fails. */
export function useBuildingScore(address: AddressRecord) {
  const lead = useLeadResult(address.key);
  const surfaces = useSurfaces(address.key);
  const { risk } = address;
  const { storm, drought } = useMemo(() => extraHazards(address.key), [address.key]);
  const sites = useMemo(() => siteFlags(address.key), [address.key]);
  const context = useMemo(() => localContext(address.key), [address.key]);
  const heat = risk.heat ?? null;
  // The data script writes 0 when no grid cell was found, and the grid's own rain levels start at 1.
  const flood = risk.rain === 0 ? null : overallRisk(risk);
  const score = useMemo(
    () => computeBuildingScore({ flood, heat, storm, drought, lead: lead.data?.status ?? null }),
    [flood, heat, storm, drought, lead.data?.status],
  );
  return {
    score,
    levels: { heat, storm, drought },
    lead: lead.data,
    leadPending: lead.isPending,
    // Settled, with data or an error: the score will not change any more.
    settled: !lead.isPending && !surfaces.isPending,
    surfaces: surfaces.data,
    sites,
    context,
  };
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
            borough: address.data.borough,
            building: building.data,
            permits: permits.data,
            works: works.data,
          })
        : undefined,
    [address.data, building.data, permits.data, works.data, includeCompleted],
  );
  return derivedFrom([address, building, permits, works], data);
}
