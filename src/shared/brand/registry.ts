// Imports keep the .ts extension: app.config.ts loads this file with Node, which needs it.
import { laval } from './brands/laval.ts';
import { longueuil } from './brands/longueuil.ts';
import { montreal } from './brands/montreal.ts';
import { quebec } from './brands/quebec.ts';
import type { Brand } from './types.ts';

// The only list of known brands. Plain TypeScript (no React Native) so app.config.ts can read it.
export const DEFAULT_BRAND_ID = 'montreal';

// Order = order of the hidden brand screen (/marque).
export const BRANDS: Record<string, Brand> = {
  montreal,
  laval,
  longueuil,
  quebec,
};

/** The brand for an EXPO_PUBLIC_BRAND value: empty means the default, unknown falls back with a warning. */
export function resolveBrand(id: string | undefined): Brand {
  const key = id?.trim().toLowerCase() || DEFAULT_BRAND_ID;
  const found = BRANDS[key];
  if (!found) {
    console.warn(
      `Marque inconnue « ${key} » dans EXPO_PUBLIC_BRAND, retour à « ${DEFAULT_BRAND_ID} ».`,
    );
    return BRANDS[DEFAULT_BRAND_ID];
  }
  return found;
}
