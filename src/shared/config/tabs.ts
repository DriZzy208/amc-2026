import type { AndroidSymbol, SFSymbol } from 'expo-symbols';

import { brand } from '@/shared/brand';
import { t } from '@/shared/i18n';

// Bottom tabs, in order. Add an entry here when a feature gets its own tab.
// `route` = file name in src/app/(tabs)/, `sf` = iOS SF Symbol, `md` = Android Material icon.
// Tabs are native, so they use system symbols, not <Icon />. Like the Phosphor set, the selected
// tab shows the filled variant of the same outline symbol.

type SymbolStates<T> = T | { default: T; selected: T };

export type TabConfig = {
  route: string;
  label: string;
  sf: SymbolStates<SFSymbol>;
  md: SymbolStates<AndroidSymbol>;
};

export const TABS: TabConfig[] = [
  // tabs:start
  {
    route: 'recherche',
    get label() {
      return t('Rechercher', 'Search');
    },
    sf: 'magnifyingglass',
    md: 'search',
  },
  {
    route: 'carnet',
    get label() {
      return t('Mon carnet', 'My home');
    },
    sf: { default: 'book.closed', selected: 'book.closed.fill' },
    md: 'menu_book',
  },
  {
    route: 'ville',
    // Getters: read when the tabs draw, so labels follow a brand or language switch.
    get label() {
      return t(brand.copy.cityTabLabel);
    },
    sf: { default: 'map', selected: 'map.fill' },
    md: 'map',
  },
  // tabs:end
];
