import type { AndroidSymbol, SFSymbol } from 'expo-symbols';

// Bottom tabs, in order. Edited by `npm run feature:new` on main only.
// `route` = file name in src/app/(tabs)/, `sf` = iOS SF Symbol, `md` = Android Material icon.

export type TabConfig = {
  route: string;
  label: string;
  sf: SFSymbol;
  md: AndroidSymbol;
};

export const TABS: TabConfig[] = [
  // tabs:start
  { route: 'example', label: 'Exemple', sf: 'square.grid.2x2', md: 'grid_view' },
  // tabs:end
];
