import raw from '@/assets/data/siteFlags.json';
import type { AddressKey } from '@/shared/domain';

import { addressPosition, matchesAddresses } from './climateHazards';

// Old quarries and listed contaminated land (scripts/data/build_site_flags.py). Descriptive only:
// the City's positions are approximate and its list has neither a date nor a remediation status.
type SiteFlagFile = {
  count: number;
  keysHash: number;
  quarryInside: AddressKey[];
  quarryNear: AddressKey[];
  contaminated: AddressKey[];
};
const file = raw as SiteFlagFile;

export type QuarryFlag = 'inside' | 'near' | 'none';
export type SiteFlags = { quarry: QuarryFlag | null; contaminated: boolean | null };

let sets: { inside: Set<AddressKey>; near: Set<AddressKey>; listed: Set<AddressKey> } | null = null;

/** Null values mean "not evaluated": the file was built from other addresses. */
export function siteFlags(key: AddressKey): SiteFlags {
  // Addresses outside this file were not evaluated: never report them as clear.
  if (!matchesAddresses(file) || addressPosition(key) === undefined) {
    return { quarry: null, contaminated: null };
  }
  sets ??= {
    inside: new Set(file.quarryInside),
    near: new Set(file.quarryNear),
    listed: new Set(file.contaminated),
  };
  const quarry = sets.inside.has(key) ? 'inside' : sets.near.has(key) ? 'near' : 'none';
  return { quarry, contaminated: sets.listed.has(key) };
}
