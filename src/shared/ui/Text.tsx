import {
  Text as RNText,
  StyleSheet,
  type TextProps as RNTextProps,
  type TextStyle,
} from 'react-native';

import { useTheme, type ColorName, type FontWeightName } from '@/shared/theme';

type Variant = 'display' | 'title' | 'subtitle' | 'body' | 'caption';

export type TextProps = RNTextProps & {
  variant?: Variant;
  color?: ColorName;
  /** Weight of the text. Defaults: display/title 'bold', subtitle 'semibold', the rest 'regular'. */
  weight?: FontWeightName;
  /** Shortcut for weight="bold". */
  bold?: boolean;
  center?: boolean;
};

const WEIGHT_VALUE: Record<FontWeightName, TextStyle['fontWeight']> = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

const DEFAULT_WEIGHT: Record<Variant, FontWeightName> = {
  display: 'bold',
  title: 'bold',
  subtitle: 'semibold',
  body: 'regular',
  caption: 'regular',
};

// fontWeight passed in style (e.g. { fontWeight: '500' }) is mapped to the matching brand family,
// because a custom font file has a single weight and Android ignores fontWeight on it.
function weightFromStyle(value: TextStyle['fontWeight']): FontWeightName | undefined {
  switch (String(value)) {
    case '100':
    case '200':
    case '300':
    case '400':
    case 'normal':
      return 'regular';
    case '500':
      return 'medium';
    case '600':
      return 'semibold';
    case '700':
    case '800':
    case '900':
    case 'bold':
      return 'bold';
    default:
      return undefined;
  }
}

export function Text({
  variant = 'body',
  color = 'text',
  weight,
  bold,
  center,
  style,
  ...rest
}: TextProps) {
  const { colors, fonts, fontSize, letterSpacing } = useTheme();
  const styleWeight = weightFromStyle(StyleSheet.flatten(style)?.fontWeight);
  const resolved: FontWeightName =
    styleWeight ?? weight ?? (bold ? 'bold' : DEFAULT_WEIGHT[variant]);
  // A brand font carries its weight in its family; the system font gets it from fontWeight.
  const fontFamily = fonts[resolved] ?? (resolved === 'regular' ? undefined : fonts.bold);

  return (
    <RNText
      style={[
        {
          color: colors[color],
          fontSize: fontSize[variant],
          lineHeight: Math.round(fontSize[variant] * 1.35),
          letterSpacing: letterSpacing[variant],
          fontFamily,
          textAlign: center ? 'center' : undefined,
        },
        style,
        // Last, so a fontWeight in style cannot fake-bold a brand font.
        { fontWeight: fontFamily ? undefined : WEIGHT_VALUE[resolved] },
      ]}
      {...rest}
    />
  );
}
