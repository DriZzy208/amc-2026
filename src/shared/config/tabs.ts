import type { AndroidSymbol, SFSymbol } from 'expo-symbols';

// Bottom tabs, in order. Add an entry here when a feature gets its own tab.
// `route` = file name in src/app/(tabs)/, `sf` = iOS SF Symbol, `md` = Android Material icon.

export type TabConfig = {
  route: string;
  label: string;
  sf: SFSymbol;
  md: AndroidSymbol;
};

export const TABS: TabConfig[] = [
  // tabs:start
  { route: 'recherche', label: 'Rechercher', sf: 'magnifyingglass', md: 'search' },
  { route: 'carnet', label: 'Mon carnet', sf: 'house', md: 'home' },
  { route: 'ville', label: 'Ville', sf: 'map', md: 'map' },
  // tabs:end
];
