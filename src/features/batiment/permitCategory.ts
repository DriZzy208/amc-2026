import type { PermitCategory } from '@/shared/domain';

// Checked in order: the first matching category wins, so specific words come first
// ("Imperméabilisation des murs de fondation" is waterproofing, not foundation).
const CATEGORY_KEYWORDS: [PermitCategory, string[]][] = [
  ['backflow', ['clapet', 'antiretour', 'anti-retour']],
  ['waterproofing', ['impermeabilisation', 'membrane']],
  ['drain', ['drain']],
  ['foundation', ['fondation']],
  ['roof', ['toit', 'couverture']],
];

function fold(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Derives a permit category from keywords in its description, ignoring case and accents. */
export function categorizePermit(description: string): PermitCategory {
  const text = fold(description);
  const match = CATEGORY_KEYWORDS.find(([, words]) => words.some((word) => text.includes(word)));
  return match?.[0] ?? 'other';
}
