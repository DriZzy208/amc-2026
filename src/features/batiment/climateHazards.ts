import raw from '@/assets/data/hazards.json';
import { ADDRESSES } from '@/shared/data';
import type { AddressKey, RiskLevel } from '@/shared/domain';

// Storm and drought levels from the City's 2025 grid (scripts/data/build_hazards.py). Kept apart
// because the shared `Risk` type is frozen, one character per address to keep the app small.
type HazardFile = { count: number; keysHash: number; storm: string; drought: string };
const hazards = raw as HazardFile;

export type ExtraHazards = { storm: RiskLevel | null; drought: RiskLevel | null };

/** FNV-1a over the keys. Must match keys_hash() in scripts/data/build_hazards.py. */
function keysHash(keys: string[]): number {
  let value = 0x811c9dc5;
  for (const key of keys) {
    const text = `${key}\n`;
    for (let i = 0; i < text.length; i += 1) {
      value = Math.imul(value ^ text.charCodeAt(i), 0x01000193) >>> 0;
    }
  }
  return value;
}

let addressesHash: number | null = null;

/** Whether a generated data file was built from the current addresses.json. */
export function matchesAddresses(file: { count: number; keysHash: number }): boolean {
  if (file.count !== ADDRESSES.length) return false;
  addressesHash ??= keysHash(ADDRESSES.map((address) => address.key));
  return addressesHash === file.keysHash;
}

let positions: Map<AddressKey, number> | null = null;

/** Built on first use. Stays empty if the file no longer matches addresses.json. */
function hazardPositions(): Map<AddressKey, number> {
  if (positions) return positions;
  positions = matchesAddresses(hazards)
    ? new Map(ADDRESSES.map((address, index) => [address.key, index]))
    : new Map();
  return positions;
}

function levelAt(levels: string, position: number | undefined): RiskLevel | null {
  if (position === undefined) return null;
  const level = Number(levels[position]);
  return Number.isInteger(level) && level >= 0 && level <= 5 ? (level as RiskLevel) : null;
}

export function extraHazards(key: AddressKey): ExtraHazards {
  const position = hazardPositions().get(key);
  return { storm: levelAt(hazards.storm, position), drought: levelAt(hazards.drought, position) };
}
