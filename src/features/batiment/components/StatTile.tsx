import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useTheme, type ColorName } from '@/shared/theme';
import { Icon, Text, type IconName } from '@/shared/ui';

import { TABULAR } from '../tabular';

const ICON_TILE = 44;

/** A key figure of the building: a soft tint in the corner, the icon on a small tile, label then value. */
export function StatTile({
  label,
  value,
  icon,
  tint,
}: {
  label: string;
  value: string;
  icon: IconName;
  tint: ColorName;
}) {
  const { colors, spacing, radius } = useTheme();
  const gradientId = `tint-${label}`;

  return (
    <View
      style={{
        flexGrow: 1,
        flexBasis: '40%',
        minHeight: 120,
        justifyContent: 'flex-end',
        gap: spacing.xs,
        padding: spacing.lg,
        borderRadius: radius.lg,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.border,
        backgroundColor: colors.background,
        overflow: 'hidden',
      }}>
      <Svg style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={gradientId} cx="100%" cy="0%" r="90%">
            <Stop offset="0" stopColor={colors[tint]} stopOpacity={0.3} />
            <Stop offset="1" stopColor={colors[tint]} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${gradientId})`} />
      </Svg>
      <View
        style={{
          position: 'absolute',
          top: spacing.md,
          right: spacing.md,
          width: ICON_TILE,
          height: ICON_TILE,
          borderRadius: radius.md,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
          transform: [{ rotate: '-8deg' }],
          shadowColor: colors.text,
          shadowOpacity: 0.12,
          shadowRadius: spacing.sm,
          shadowOffset: { width: 0, height: spacing.xs },
          elevation: 3,
        }}>
        <Icon name={icon} size={20} color={tint} />
      </View>
      <Text color="textMuted">{label}</Text>
      <Text variant="subtitle" numberOfLines={1} style={TABULAR}>
        {value}
      </Text>
    </View>
  );
}
