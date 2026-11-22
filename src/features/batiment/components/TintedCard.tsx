import { useId, useState } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, {
  Defs,
  FeComposite,
  FeFlood,
  FeGaussianBlur,
  FeMerge,
  FeMergeNode,
  FeOffset,
  Filter,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import { useTheme, type ColorName } from '@/shared/theme';
import { Icon, type IconName } from '@/shared/ui';

// Hexagon in the top right corner, echoing the logo's shield. Centered near the corner so the card clips it.
const HEX_RADIUS = 42;
const HEX_INSET = 20;

const HEX_CORNER = 0.2; // share of the radius rounded off at each corner

/** Path of a flat-top hexagon of radius r centered on (cx, cy), with rounded corners. */
function roundedHexagon(cx: number, cy: number, r: number): string {
  const corners = Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  });
  // Each side is r long: stop short of every corner by `cut` and curve through the corner.
  const cut = r * HEX_CORNER;
  const toward = (from: { x: number; y: number }, to: { x: number; y: number }) => ({
    x: from.x + ((to.x - from.x) * cut) / r,
    y: from.y + ((to.y - from.y) * cut) / r,
  });
  return (
    corners
      .map((corner, i) => {
        const before = toward(corner, corners[(i + 5) % 6]);
        const after = toward(corner, corners[(i + 1) % 6]);
        return `${i === 0 ? 'M' : 'L'} ${before.x} ${before.y} Q ${corner.x} ${corner.y} ${after.x} ${after.y}`;
      })
      .join(' ') + ' Z'
  );
}

/**
 * Card with a white hexagon and an optional icon in the top right corner.
 * Solid: the color, lit with white from that corner. Soft: a white card the color spreads into from that corner.
 */
export function TintedCard({
  color,
  icon,
  iconColor,
  hexagon = true,
  soft = false,
  wash = false,
  tint,
  lightFrom = 'right',
  style,
  children,
}: {
  color: ColorName;
  icon?: IconName;
  iconColor?: ColorName;
  hexagon?: boolean;
  soft?: boolean;
  /** Light or color spreading from the top right corner. */
  wash?: boolean;
  /** Light card: white tinted with the color at this opacity, instead of the full color. */
  tint?: number;
  /** Top corner the light or color comes from. */
  lightFrom?: 'left' | 'right';
  style?: ViewStyle;
  children: React.ReactNode;
}) {
  const { colors, spacing, radius } = useTheme();
  const shadowId = useId();
  const washId = useId();
  const [width, setWidth] = useState(0);

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[
        {
          gap: spacing.xs,
          padding: spacing.lg,
          borderRadius: radius.md,
          backgroundColor: soft || tint !== undefined ? colors.surface : colors[color],
          borderWidth: soft ? StyleSheet.hairlineWidth : 0,
          borderColor: colors.border,
          overflow: 'hidden',
        },
        style,
      ]}>
      <Svg style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient
            id={washId}
            cx={lightFrom === 'left' ? '15%' : '85%'}
            cy="0%"
            rx="75%"
            ry="90%">
            <Stop offset="0" stopColor={soft ? colors[color] : colors.surface} stopOpacity={0.35} />
            <Stop offset="1" stopColor={soft ? colors[color] : colors.surface} stopOpacity={0} />
          </RadialGradient>
          {/* Soft drop shadow under the hexagon. */}
          <Filter id={shadowId} x="-50%" y="-50%" width="200%" height="200%">
            <FeGaussianBlur in="SourceAlpha" stdDeviation={6} result="blur" />
            <FeOffset in="blur" dx={0} dy={4} result="offset" />
            <FeFlood floodColor={colors.text} floodOpacity={0.3} result="color" />
            <FeComposite in="color" in2="offset" operator="in" result="shadow" />
            <FeMerge>
              <FeMergeNode in="shadow" />
              <FeMergeNode in="SourceGraphic" />
            </FeMerge>
          </Filter>
        </Defs>
        {tint !== undefined ? (
          <Rect width="100%" height="100%" fill={colors[color]} fillOpacity={tint} />
        ) : null}
        {wash ? <Rect width="100%" height="100%" fill={`url(#${washId})`} /> : null}
        {hexagon && width > 0 ? (
          <Path
            d={roundedHexagon(width - HEX_INSET, HEX_INSET, HEX_RADIUS)}
            fill={soft ? colors.surface : colors.background}
            fillOpacity={soft ? 1 : 0.7}
            filter={`url(#${shadowId})`}
          />
        ) : null}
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
