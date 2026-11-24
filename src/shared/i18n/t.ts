// The active language and t(), with no dependency, so plain TypeScript modules (rules, labels, the
// carnet's storage) and their Node tests can import it directly. French until index.ts reads the
// phone's language at startup.

export type Locale = 'fr' | 'en';
export type Localized = { fr: string; en: string };

let active: Locale = 'fr';

/** The text of the active language. Takes a French/English pair or a Localized object. */
export function t(fr: string, en: string): string;
export function t(text: Localized): string;
export function t(fr: string | Localized, en?: string): string {
  if (typeof fr !== 'string') return fr[active];
  return active === 'en' && en !== undefined ? en : fr;
}

/** The active language, for code outside React. */
export function getLocale(): Locale {
  return active;
}

/** BCP 47 tag for dates and numbers (Intl, toLocaleDateString). */
export function intlLocale(): string {
  return active === 'en' ? 'en-CA' : 'fr-CA';
}

/** Changes the language. Use setLocale() from shared/i18n, which also redraws and remembers it. */
export function setActiveLocale(next: Locale) {
  active = next;
}
