import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { useEffect, useState, useSyncExternalStore } from 'react';

import { getLocale, setActiveLocale, type Locale } from './t';

export { getLocale, intlLocale, t, type Locale, type Localized } from './t';

// Two languages, French and English. Texts stay next to the code that uses them:
// t('Rechercher', 'Search') returns the one of the active language (see ./t.ts). Works outside
// React too (rules, labels, errors). Components subscribe with useLocale(); the root layout
// remounts the screens on a switch, so every text is drawn again in the new language.

export const LOCALES: Locale[] = ['fr', 'en'];
const STORAGE_KEY = 'langue:active';

/** The phone's language when it is French, English otherwise. */
function deviceLocale(): Locale {
  return getLocales()[0]?.languageCode === 'fr' ? 'fr' : 'en';
}

setActiveLocale(deviceLocale());
const listeners = new Set<() => void>();
const switchHooks = new Set<(next: Locale) => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function apply(next: Locale) {
  if (next === getLocale()) return;
  setActiveLocale(next);
  switchHooks.forEach((hook) => hook(next));
  listeners.forEach((listener) => listener());
}

/** Runs before listeners on every switch (the query cache drops translated data). Returns an unsubscribe. */
export function onLocaleSwitch(hook: (next: Locale) => void): () => void {
  switchHooks.add(hook);
  return () => switchHooks.delete(hook);
}

/** Switches the app's language and remembers it on the phone. */
export function setLocale(next: Locale) {
  apply(next);
  AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
}

/** Restores the language chosen on this phone, once at startup. True when done (even on error). */
export function useRestoredLocale(): boolean {
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved === 'fr' || saved === 'en') apply(saved);
      })
      .catch(() => {})
      .finally(() => setRestored(true));
  }, []);
  return restored;
}

/** The active language for a component; it redraws when the language switches. */
export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, getLocale, getLocale);
}
