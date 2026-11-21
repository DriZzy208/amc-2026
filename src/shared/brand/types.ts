import type { SubsidyId } from '@/shared/domain/types';
import type { IconName } from '@/shared/ui/icons/names';

// A brand is the organization that offers the app (the City of Montréal by default).
// It only changes the look and the texts: screens read it, they never branch on it.

/** Brand colors. Neutrals, states and the risk scale are fixed in shared/theme/tokens.ts. */
export type BrandColors = {
  primary: string;
  primaryDark: string;
  primarySoft: string;
  accent: string;
  onPrimary: string;
};

export type BrandFont = {
  // Font family names; undefined = system font (San Francisco / Roboto).
  regular?: string;
  medium?: string;
  bold?: string;
  // Files loaded with expo-font at startup, e.g. { 'Inter-Bold': require('@/assets/fonts/Inter-Bold.ttf') }.
  files?: Record<string, number>;
};

export type BrandIcons = {
  // 'city' = SVG icons of the City of Montréal (shared/ui/icons/montreal.ts), 'ionicons' = @expo/vector-icons.
  set: 'city' | 'ionicons';
  // One-off overrides: a semantic name drawn with another glyph of the set.
  overrides?: Partial<Record<IconName, string>>;
};

export type Brand = {
  id: string;
  appName: string;
  cityName: string;
  tagline: string;
  colors: { light: BrandColors; dark: BrandColors };
  font: BrandFont;
  icons: BrandIcons;
  copy: {
    welcomeTitle: string;
    welcomeBody: string;
    cityTabLabel: string;
    cityIntro: string;
  };
  // Programs offered on top of the Québec-wide ones (shared/data/subsidies.ts).
  programs: SubsidyId[];
  map: { latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number };
  contact: { phone: string; url: string };
};
