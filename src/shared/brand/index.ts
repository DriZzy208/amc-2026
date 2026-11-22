import { resolveBrand } from './registry';
import type { Brand } from './types';

export type * from './types';
export { fontFilesFor } from './fonts';
export { wordmarkFor } from './wordmarks';

/** The active brand, chosen once at build time by EXPO_PUBLIC_BRAND (no switch at runtime). */
export const brand: Brand = resolveBrand(process.env.EXPO_PUBLIC_BRAND);

/** Brand texts and settings for a component: app name, city, welcome copy, programs, map center, contact. */
export function useBrand(): Brand {
  return brand;
}
