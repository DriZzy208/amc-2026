import { useId } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useTheme, type ColorName } from '@/shared/theme';
import { Icon, type IconName } from '@/shared/ui';

const SOFT_WASH = 0.18;

/** Card filled with one color, lighter in the top right corner, where an optional icon sits. */
export function TintedCard({
  color,
  icon,
  iconColor,
  soft = false,
  style,
  children,
}: {
  color: ColorName;
  icon?: IconName;
  iconColor?: ColorName;
  // A pale wash of the color instead of the full color, for text in the regular ink.
  soft?: boolean;
  style?: ViewStyle;
  children: React.ReactNode;
}) {
  const { colors, spacing, radius } = useTheme();
  const gradientId = useId();

  return (
    <View
      style={[
        {
          gap: spacing.xs,
          padding: spacing.lg,
          borderRadius: radius.lg,
          backgroundColor: soft ? colors.background : colors[color],
          overflow: 'hidden',
        },
        style,
      ]}>
      {soft ? (
        <View
          style={[StyleSheet.absoluteFill, { backgroundColor: colors[color], opacity: SOFT_WASH }]}
        />
      ) : null}
      <Svg style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={gradientId} cx="100%" cy="0%" r="90%">
            <Stop offset="0" stopColor={colors.background} stopOpacity={0.35} />
            <Stop offset="1" stopColor={colors.background} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${gradientId})`} />
      </Svg>
      {icon ? (
        <View style={{ position: 'absolute', top: spacing.lg, right: spacing.lg }}>
          <Icon name={icon} size={24} color={iconColor} />
        </View>
      ) : null}
      {children}
    </View>
  );
}
