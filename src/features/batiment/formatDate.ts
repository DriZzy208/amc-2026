const MONTHS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

/** "2019-03-12" → "12 mars 2019". Read from the string: parsing it with Date would shift it by the time zone. */
export function formatIsoDate(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) return iso.slice(0, 10);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}
