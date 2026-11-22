// Turns the assessment roll's usage label ("Logement", "Immeuble à bureaux"…) into the short word a
// Montrealer uses for the building: for homes, the number of units says it (duplex, triplex…).

const PLEX: Record<number, string> = {
  1: 'Maison',
  2: 'Duplex',
  3: 'Triplex',
  4: 'Quadruplex',
  5: 'Quintuplex',
};

// First match wins: checked against the lowercase usage label.
const RULES: [RegExp, string][] = [
  [/condo|copropri/, 'Condo'],
  [/logement|habitation|résiden|maison/, 'Résidentiel'],
  [/bureau/, 'Bureaux'],
  [/commerc|vente|magasin|restaura|épicerie|dépanneur/, 'Commerce'],
  [/industr|manufactur|entrepôt|atelier/, 'Industriel'],
  [/école|enseignement|garderie/, 'École'],
  [/culte|église/, 'Lieu de culte'],
  [/stationnement|garage/, 'Stationnement'],
];

/** Short building type for the summary, or null when the roll has no usage. */
export function buildingType(usage: string | null, units: number | null): string | null {
  if (!usage) return null;
  const label = usage.toLowerCase();
  const type = RULES.find(([pattern]) => pattern.test(label))?.[1];
  if (type === 'Résidentiel' && units !== null && units > 0) {
    return PLEX[units] ?? 'Immeuble';
  }
  return type ?? usage.charAt(0).toUpperCase() + usage.slice(1).toLowerCase();
}
