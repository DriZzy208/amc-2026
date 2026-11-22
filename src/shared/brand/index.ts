import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, useSyncExternalStore } from 'react';

import { BRANDS, resolveBrand } from './registry';
import type { Brand } from './types';

export type * from './types';
export { BRANDS, DEFAULT_BRAND_ID } from './registry';
export { allBrandFontFiles, fontFilesFor } from './fonts';
export { wordmarkFor } from './wordmarks';

// The brand chosen at build time by EXPO_PUBLIC_BRAND. The hidden brand screen (/marque) can
// switch to another registered brand at runtime, for the demo; that choice is kept on the phone.
const ENV_BRAND = resolveBrand(process.env.EXPO_PUBLIC_BRAND);
const STORAGE_KEY = 'marque:active';

/**
 * The active brand for code outside React (tokens, subsidies, Node config). Always the same object,
 * updated in place when the brand switches. Components read useBrand() instead, which returns a
 * new object on a switch, so the React Compiler's memoization sees the change.
 */
export const brand: Brand = { ...ENV_BRAND };

const listeners = new Set<() => void>();
let active: Brand = ENV_BRAND;
const switchHooks: ((next: Brand) => void)[] = [];

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getActive() {
  return active;
}

/** Runs before listeners on every switch: shared/theme uses it to refresh the palette. */
export function onBrandSwitch(hook: (next: Brand) => void) {
  switchHooks.push(hook);
}

function apply(next: Brand) {
  if (next.id === active.id) return;
  Object.assign(brand, next);
  active = next;
  switchHooks.forEach((hook) => hook(next));
  listeners.forEach((listener) => listener());
}

/** Switches the app to a registered brand and remembers it. Unknown ids are ignored. */
export function setActiveBrand(id: string) {
  const next = BRANDS[id];
  if (!next) return;
  apply(next);
  AsyncStorage.setItem(STORAGE_KEY, id).catch(() => {});
}

/** Forgets the switched brand and goes back to the one of EXPO_PUBLIC_BRAND. */
export function resetActiveBrand() {
  apply(ENV_BRAND);
  AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
}

/** The brand of EXPO_PUBLIC_BRAND, which the app starts with when nothing was switched. */
export const buildBrandId = ENV_BRAND.id;

/** Restores the brand switched on this phone, once at startup. True when done (even on error). */
export function useRestoredBrand(): boolean {
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((id) => {
        if (id && BRANDS[id]) apply(BRANDS[id]);
      })
      .catch(() => {})
      .finally(() => setRestored(true));
  }, []);
  return restored;
}

/** Brand texts and settings for a component: app name, city, welcome copy, programs, map center, contact. */
export function useBrand(): Brand {
  return useSyncExternalStore(subscribe, getActive, getActive);
}
