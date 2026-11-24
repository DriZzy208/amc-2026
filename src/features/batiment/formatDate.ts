import { t } from '@/shared/i18n';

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

const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** "2019-03-12" → "12 mars 2019" or "March 12, 2019". Read from the string: parsing it with Date would shift it by the time zone. */
export function formatIsoDate(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) return iso.slice(0, 10);
  return t(`${day} ${MONTHS[month - 1]} ${year}`, `${MONTHS_EN[month - 1]} ${day}, ${year}`);
}
