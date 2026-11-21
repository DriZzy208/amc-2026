import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import { useTheme, type ColorName } from '@/shared/theme';
import { Icon, Text, type IconName } from '@/shared/ui';

import { TABULAR } from '../tabular';

const NOTCH = 56; // square cut out of the top right corner, where the icon sits
const NOTCH_RADIUS = 14;
const TILE_INSET = 4;

/**
 * Card outline with a notch in the top right corner: the edge runs around the notch with rounded turns,
 * convex where it leaves the top edge and joins the right edge, concave at the inner corner.
 */
function notchedCard(width: number, height: number, corner: number): string {
  const n = NOTCH;
  const r = NOTCH_RADIUS;
  return [
    `M ${corner} 0`,
    `H ${width - n - r}`,
    `A ${r} ${r} 0 0 1 ${width - n} ${r}`,
    `V ${n - r}`,
    `A ${r} ${r} 0 0 0 ${width - n + r} ${n}`,
    `H ${width - r}`,
    `A ${r} ${r} 0 0 1 ${width} ${n + r}`,
    `V ${height - corner}`,
    `A ${corner} ${corner} 0 0 1 ${width - corner} ${height}`,
    `H ${corner}`,
    `A ${corner} ${corner} 0 0 1 0 ${height - corner}`,
    `V ${corner}`,
    `A ${corner} ${corner} 0 0 1 ${corner} 0`,
    'Z',
  ].join(' ');
}

/** A key figure of the building: a notched card tinted from the corner, the icon in the notch. */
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
  const [size, setSize] = useState({ width: 0, height: 0 });
  const gradientId = `tint-${label}`;
  const outline = size.width > 0 ? notchedCard(size.width, size.height, radius.lg) : null;

  return (
    <View
      onLayout={(event) => setSize(event.nativeEvent.layout)}
      style={{
        flexGrow: 1,
        flexBasis: '40%',
        minHeight: 120,
        justifyContent: 'flex-end',
        gap: spacing.xs,
        padding: spacing.lg,
      }}>
      {outline ? (
        <Svg style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id={gradientId} cx="100%" cy="0%" r="90%">
              <Stop offset="0" stopColor={colors[tint]} stopOpacity={0.3} />
              <Stop offset="1" stopColor={colors[tint]} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Path d={outline} fill={colors.background} />
          <Path
            d={outline}
            fill={`url(#${gradientId})`}
            stroke={colors.border}
            strokeWidth={StyleSheet.hairlineWidth}
          />
        </Svg>
      ) : null}
      <View
        style={{
          position: 'absolute',
          top: TILE_INSET,
          right: TILE_INSET,
          width: NOTCH - TILE_INSET * 2,
          height: NOTCH - TILE_INSET * 2,
          borderRadius: NOTCH_RADIUS - TILE_INSET,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
          shadowColor: colors[tint],
          shadowOpacity: 0.25,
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
