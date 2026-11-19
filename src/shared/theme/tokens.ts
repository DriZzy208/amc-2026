// Design tokens. Change the palette here once the theme of the app is known,
// everything else (ui/, features/) reads from useTheme().

export const palette = {
  light: {
    primary: '#2F6BFF',
    onPrimary: '#FFFFFF',
    background: '#FFFFFF',
    surface: '#F3F4F7',
    surfaceAlt: '#E6E8EE',
    border: '#D9DCE3',
    text: '#0E1116',
    textMuted: '#5D6470',
    success: '#1F9D55',
    warning: '#C98A00',
    danger: '#D93838',
  },
  dark: {
    primary: '#6F97FF',
    onPrimary: '#0B0D12',
    background: '#0B0D12',
    surface: '#171A21',
    surfaceAlt: '#22262F',
    border: '#2C313B',
    text: '#F2F4F8',
    textMuted: '#A3AAB6',
    success: '#3BC47A',
    warning: '#E8B23A',
    danger: '#FF6B6B',
  },
} as const;

export type ColorName = keyof typeof palette.light;
export type Colors = Record<ColorName, string>;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 20,
  pill: 999,
} as const;

export const fontSize = {
  caption: 13,
  body: 16,
  subtitle: 20,
  title: 28,
  display: 36,
} as const;
