import baseRanges from '@/assets/data/citywide/baseRanges.json';
import raw from '@/assets/data/addresses.json';
import type { AddressKey, AddressRecord } from '@/shared/domain';

import { findCityAddress, loadCityAddress } from './citywide';
import { DEMO_ADDRESSES } from './fixtures';

// Contract with scripts/data/build_data.py:
//   assets/data/addresses.json is exactly AddressRecord[] (see src/shared/domain/types.ts).
//   `key` is built with toAddressKey() from src/shared/domain/address.ts (same rules in Python).
//   Coordinates in WGS84 (lat/lng), risk levels 0-5, basin as a boolean.
// Metro cannot import a file that may not exist, so the JSON always ships; an empty array falls back to fixtures.

const records = raw as AddressRecord[];

export const ADDRESSES: AddressRecord[] = records.length > 0 ? records : DEMO_ADDRESSES;

const BY_KEY = new Map(ADDRESSES.map((a) => [a.key, a]));

let rangesApplied = false;

/** Adds the last civic number of each range. Kept apart so addresses.json never changes. */
export function applyCivicRanges() {
  if (rangesApplied) return;
  rangesApplied = true;
  if (baseRanges.count !== records.length) return;
  const spans = baseRanges.spans.split(',');
  records.forEach((address, position) => {
    if (spans[position]) address.civicEnd = String(Number(address.civic) + Number(spans[position]));
  });
}

/** Synchronous lookup: an address of the 16 extra boroughs is found only once its file is decoded. */
export function findAddress(key: AddressKey): AddressRecord | undefined {
  return BY_KEY.get(key) ?? findCityAddress(key);
}

/** Lookup across all of Montréal, decoding the borough file if needed. */
export async function loadAddress(key: AddressKey): Promise<AddressRecord | undefined> {
  applyCivicRanges();
  return BY_KEY.get(key) ?? loadCityAddress(key);
}
