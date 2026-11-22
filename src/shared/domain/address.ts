import type { AddressKey } from './types';

// Address normalization shared by every dataset (permits, assessment roll, embedded addresses.json).
// scripts/data/build_data.py must produce exactly the same keys.
//
// Expected cases:
//   normalizeStreet('rue de Mentana  (MTL)')        -> 'rue de mentana'
//   normalizeStreet('avenue du Mont-Royal Est')     -> 'avenue du mont-royal est'
//   parsePermitLocation('3767  rue de Mentana')      -> { civic: '3767', street: 'rue de Mentana' }
//   '3767  rue de Mentana' (parsed, then toAddressKey) -> '3767|rue de mentana'

/** Lowercase, strip accents, drop a trailing " (XXX)" suffix, collapse spaces, trim. */
export function normalizeStreet(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s*\([^)]*\)\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** "3767-3771" + "rue de Mentana" -> "3767|rue de mentana": keeps the first civic of a range, all lowercase. */
export function toAddressKey(civic: string, street: string): AddressKey {
  const firstCivic = civic
    .trim()
    .split(/\s*[-–]\s*/)[0]
    .toLowerCase();
  return `${firstCivic}|${normalizeStreet(street)}`;
}

/** Splits a permit "emplacement" ("3767  rue de Mentana") into civic number and street. */
export function parsePermitLocation(emplacement: string): { civic: string; street: string } | null {
  const match = emplacement.trim().match(/^(\d+[A-Za-z]?)(?:-\d+[A-Za-z]?)?\s+(.+)$/);
  if (!match) return null;
  return { civic: match[1], street: match[2].replace(/\s+/g, ' ').trim() };
}

/** The "<civic>|<street>" part of a key, without the borough some citywide keys end with. */
export function bareAddressKey(key: AddressKey): AddressKey {
  return key.split('|').slice(0, 2).join('|');
}

/** Parses an AddressKey back into its parts. */
export function splitAddressKey(key: AddressKey): { civic: string; street: string } {
  const [civic = '', street = ''] = key.split('|');
  return { civic, street };
}
