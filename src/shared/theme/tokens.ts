import { brand } from '@/shared/brand';

// Design tokens. Neutrals, states and the risk scale are fixed for every brand (aligned on montreal.ca);
// brand colors come from the active brand (src/shared/brand). Everything else reads from useTheme().

export const neutrals = {
  light: {
    background: '#FFFFFF',
    surface: '#F8F9FA',
    surfaceAlt: '#E9ECEF',
    border: '#CED4DA',
    text: '#212529',
    textMuted: '#637381',
    success: '#0DA566',
    warning: '#FFB833',
    danger: '#D3310A',
    verified: '#0079C4',
  },
  dark: {
    background: '#0B0D12',
    surface: '#171A21',
    surfaceAlt: '#22262F',
    border: '#2C313B',
    text: '#F2F4F8',
    textMuted: '#A3AAB6',
    success: '#3BC47A',
    warning: '#FFC95C',
    danger: '#FF6B4A',
    verified: '#4DA8E8',
  },
} as const;

/**
 * Risk scale 0 (none) to 5 (very high), and the ink drawn on it (same in both schemes, for contrast).
 * No brand can override it: risk must read the same everywhere.
 */
export const riskScale = {
  light: {
    risk0: '#8A94A3',
    risk1: '#2E9E5B',
    risk2: '#9BB536',
    risk3: '#E0A000',
    risk4: '#E8590C',
    risk5: '#B42318',
    riskInkLight: '#FFFFFF',
    riskInkDark: '#212529',
  },
  dark: {
    risk0: '#7D8694',
    risk1: '#3BC47A',
    risk2: '#B5D04A',
    risk3: '#F2B93B',
    risk4: '#FF7A33',
    risk5: '#FF5A4E',
    riskInkLight: '#FFFFFF',
    riskInkDark: '#212529',
  },
} as const;

/** Full palette per scheme: fixed neutrals + fixed risk scale + colors of the active brand. */
export const palette = {
  light: {
    ...neutrals.light,
    ...riskScale.light,
    ...brand.colors.light,
    workProgress: riskScale.light.risk4,
  },
  dark: {
    ...neutrals.dark,
    ...riskScale.dark,
    ...brand.colors.dark,
    workProgress: riskScale.dark.risk4,
  },
};

export type ColorName = keyof typeof palette.light;
export type Colors = Record<ColorName, string>;

export type FontWeightName = 'regular' | 'medium' | 'semibold' | 'bold';
export type Fonts = Partial<Record<FontWeightName, string>>;

export const fonts: Fonts = {
  regular: brand.font.regular,
  medium: brand.font.medium,
  semibold: brand.font.semibold,
  bold: brand.font.bold,
};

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

/** Tighter tracking on large text (Space Grotesk and Inter read better that way). Same keys as fontSize. */
export const letterSpacing = {
  caption: 0,
  body: 0,
  subtitle: -0.2,
  title: -0.5,
  display: -0.8,
} as const;
