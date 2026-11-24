import { t, type Localized } from '@/shared/i18n';

// Turns the assessment roll's usage label ("Logement", "Immeuble à bureaux"…) into the short word a
// Montrealer uses for the building: for homes, the number of units says it (duplex, triplex…).
// The result is in the active language.

const PLEX: Record<number, Localized> = {
  1: { fr: 'Maison', en: 'House' },
  2: { fr: 'Duplex', en: 'Duplex' },
  3: { fr: 'Triplex', en: 'Triplex' },
  4: { fr: 'Quadruplex', en: 'Fourplex' },
  5: { fr: 'Quintuplex', en: 'Fiveplex' },
};

// First match wins: checked against the lowercase usage label.
const RESIDENTIAL: Localized = { fr: 'Résidentiel', en: 'Residential' };
const RULES: [RegExp, Localized][] = [
  [/condo|copropri/, { fr: 'Condo', en: 'Condo' }],
  [/logement|habitation|résiden|maison/, RESIDENTIAL],
  [/bureau/, { fr: 'Bureaux', en: 'Offices' }],
  [/commerc|vente|magasin|restaura|épicerie|dépanneur/, { fr: 'Commerce', en: 'Retail' }],
  [/industr|manufactur|entrepôt|atelier/, { fr: 'Industriel', en: 'Industrial' }],
  [/école|enseignement|garderie/, { fr: 'École', en: 'School' }],
  [/culte|église/, { fr: 'Lieu de culte', en: 'Place of worship' }],
  [/stationnement|garage/, { fr: 'Stationnement', en: 'Parking' }],
];

/** Short building type for the summary, or null when the roll has no usage. */
export function buildingType(usage: string | null, units: number | null): string | null {
  if (!usage) return null;
  const label = usage.toLowerCase();
  const type = RULES.find(([pattern]) => pattern.test(label))?.[1];
  if (type === RESIDENTIAL && units !== null && units > 0) {
    return t(PLEX[units] ?? { fr: 'Immeuble', en: 'Apartment building' });
  }
  // Unknown usage: the roll's own label, in French.
  return type ? t(type) : usage.charAt(0).toUpperCase() + usage.slice(1).toLowerCase();
}
