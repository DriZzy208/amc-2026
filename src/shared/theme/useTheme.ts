import { useColorScheme } from 'react-native';

import {
  fonts,
  fontSize,
  letterSpacing,
  palette,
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
  const dark = useColorScheme() === 'dark';
  return {
    dark,
    colors: dark ? palette.dark : palette.light,
    fonts,
    spacing,
    radius,
    fontSize,
    letterSpacing,
  };
}
