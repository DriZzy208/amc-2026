import { useColorScheme } from 'react-native';

import { fontSize, palette, radius, spacing, type Colors } from './tokens';

export type Theme = {
  dark: boolean;
  colors: Colors;
  spacing: typeof spacing;
  radius: typeof radius;
  fontSize: typeof fontSize;
};

export function useTheme(): Theme {
  const dark = useColorScheme() === 'dark';
  return {
    dark,
    colors: dark ? palette.dark : palette.light,
    spacing,
    radius,
    fontSize,
  };
}
