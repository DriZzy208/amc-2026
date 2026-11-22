import { useColorScheme } from 'react-native';

import { useBrand } from '@/shared/brand';

import {
  brandTheme,
  fontSize,
  letterSpacing,
  radius,
  spacing,
  type Colors,
  type Fonts,
} from './tokens';

export type Theme = {
  dark: boolean;
  colors: Colors;
  fonts: Fonts;
  spacing: typeof spacing;
  radius: typeof radius;
  fontSize: typeof fontSize;
  letterSpacing: typeof letterSpacing;
};

export function useTheme(): Theme {
  // Subscribes to the active brand, so every themed component redraws when it switches.
  const theme = brandTheme(useBrand());
  const dark = useColorScheme() === 'dark';
  return {
    dark,
    colors: dark ? theme.dark : theme.light,
    fonts: theme.fonts,
    spacing,
    radius,
    fontSize,
    letterSpacing,
  };
}
