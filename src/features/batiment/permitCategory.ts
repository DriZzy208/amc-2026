import type { PermitCategory } from '@/shared/domain';
import { t, type Localized } from '@/shared/i18n';

// Checked in order: the first matching category wins, so specific words come first
// ("Imperméabilisation des murs de fondation" is waterproofing, not foundation).
// Checked against real permits: "membrane" is almost always a roof membrane, so it is not a waterproofing
// keyword, and "drain" must be a whole word so that "drainage" of a yard does not count.
const CATEGORY_KEYWORDS: [PermitCategory, RegExp][] = [
  ['backflow', /clapet|anti-?retour/],
  ['waterproofing', /impermeabilis/],
  ['drain', /\bdrains?\b/],
  ['foundation', /fondation|pieux/],
  ['roof', /\btoit|toiture|couverture/],
];

/** Short timeline title for permits whose category is known. */
const PERMIT_CATEGORY_LABELS: Record<Exclude<PermitCategory, 'other'>, Localized> = {
  backflow: { fr: 'Clapet antiretour', en: 'Backwater valve' },
  waterproofing: { fr: 'Imperméabilisation', en: 'Waterproofing' },
  drain: { fr: 'Drain', en: 'Drain' },
  foundation: { fr: 'Fondation', en: 'Foundation' },
  roof: { fr: 'Toiture', en: 'Roof' },
};

export function permitCategoryLabel(category: Exclude<PermitCategory, 'other'>): string {
  return t(PERMIT_CATEGORY_LABELS[category]);
}

function fold(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Derives a permit category from keywords in its description, ignoring case and accents. */
export function categorizePermit(description: string): PermitCategory {
  const text = fold(description);
  const match = CATEGORY_KEYWORDS.find(([, pattern]) => pattern.test(text));
  return match?.[0] ?? 'other';
}
