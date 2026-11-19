import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { useTheme, type ColorName } from '@/shared/theme';

type Variant = 'display' | 'title' | 'subtitle' | 'body' | 'caption';

export type TextProps = RNTextProps & {
  variant?: Variant;
  color?: ColorName;
  bold?: boolean;
  center?: boolean;
};

export function Text({
  variant = 'body',
  color = 'text',
  bold,
  center,
  style,
  ...rest
}: TextProps) {
  const { colors, fontSize } = useTheme();
  const isHeading = variant === 'display' || variant === 'title' || variant === 'subtitle';

  return (
    <RNText
      style={[
        {
          color: colors[color],
          fontSize: fontSize[variant],
          lineHeight: Math.round(fontSize[variant] * 1.35),
          fontWeight: bold || isHeading ? '700' : '400',
          textAlign: center ? 'center' : undefined,
        },
        style,
      ]}
      {...rest}
    />
  );
}
