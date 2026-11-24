import { normalizeStreet } from './address';
import type { Address } from './types';

// What a person types in the search field, for every address source.
// Expected cases:
//   parseAddressQuery('5781 av Déom')   -> { civic: '5781', tokens: ['av', 'deom'] }
//   parseAddressQuery('5779-81 Déom')   -> { civic: '5779', tokens: ['deom'] }
//   parseAddressQuery('36e avenue')     -> { civic: '', tokens: ['36e', 'avenue'] }

export type AddressQuery = { civic: string; tokens: string[] };

// Short forms that are not simply the start of the full word.
const ABBREVIATIONS: Record<string, string> = {
  bd: 'boulevard',
  blvd: 'boulevard',
  mt: 'mont',
  st: 'saint',
  ste: 'sainte',
};
const PARTICLES = new Set(['d', 'de', 'des', 'du', 'l', 'la', 'le', 'les']);

export function parseAddressQuery(raw: string): AddressQuery {
  const text = normalizeStreet(raw)
    .replace(/[’',.]/g, ' ')
    .trim();
  const match = text.match(/^(\d+[a-z]?)(?:\s*[-–]\s*\d+[a-z]?)?(?:\s+(.*))?$/);
  // "36e" is a numbered street, not a civic number with a letter.
  const hasCivic = match !== null && !match[1].endsWith('e');
  const street = hasCivic ? (match[2] ?? '') : text;
  return {
    civic: hasCivic ? match[1] : '',
    tokens: street.split(/[\s-]+/).filter((word) => word && !PARTICLES.has(word)),
  };
}

/** Every token starts a word of the normalized street. */
export function matchesStreet(street: string, tokens: string[]): boolean {
  const words = street.split(/[\s'’-]+/);
  return tokens.every((token) => {
    const full = ABBREVIATIONS[token];
    return words.some((word) => word.startsWith(token) || (full && word.startsWith(full)));
  });
}

/** 0 exact number, 1 inside the address's range, 2 start of the number, null no match. */
export function civicMatchRank(address: Address, civic: string): 0 | 1 | 2 | null {
  if (!civic) return 0;
  const first = address.civic.toLowerCase();
  if (first === civic) return 0;
  if (address.civicEnd && /^\d+$/.test(civic)) {
    const number = Number(civic);
    const start = Number(first);
    const end = Number(address.civicEnd);
    // Buildings use one side of the street: 5754-58 contains 5756, not 5755.
    if (number === end || (number > start && number < end && (number - start) % 2 === 0)) return 1;
  }
  return first.startsWith(civic) ? 2 : null;
}

/** "5779-5781" for a building with several door numbers, otherwise its only number. */
export function civicLabel(address: Pick<Address, 'civic' | 'civicEnd'>): string {
  return address.civicEnd ? `${address.civic}-${address.civicEnd}` : address.civic;
}
