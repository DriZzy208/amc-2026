import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { RiskLevel } from '@/shared/domain';
import { useTheme, type ColorName } from '@/shared/theme';

const WAVE_HEIGHT = 6;
const RISE_MS = 1200;
// Wait for the screen push from Search to finish, so the rise is seen and not hidden by the slide.
const RISE_DELAY_MS = 450;
// Two waves out of step, drifting at different speeds, give the water some depth.
const LAYERS = [
  { phase: 0, opacity: 0.08, driftMs: 9000 },
  { phase: Math.PI, opacity: 0.12, driftMs: 6000 },
];

/**
 * Water surface at height `top` over two card widths (four crests), filled down to the bottom.
 * Sliding it left by one card width lands on the same shape, so the drift loops without a seam.
 */
function waterPath(width: number, height: number, top: number, phase: number): string {
  const steps = 48;
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const x = (2 * width * i) / steps;
    const y = top + WAVE_HEIGHT * Math.sin((8 * Math.PI * i) / steps + phase);
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  });
  return `${points.join(' ')} L ${2 * width} ${height} L 0 ${height} Z`;
}

// Share of the card the water fills at each level. 5/5 stays below the top so the waves stay in
// sight; 4/5 sits close to it, so Élevé already looks high.
const FILL: Record<RiskLevel, number> = { 0: 0, 1: 0.18, 2: 0.36, 3: 0.54, 4: 0.76, 5: 0.85 };

/** One wave layer drifting sideways forever. */
function Wave({
  width,
  height,
  top,
  phase,
  opacity,
  driftMs,
  color,
}: {
  width: number;
  height: number;
  top: number;
  phase: number;
  opacity: number;
  driftMs: number;
  color: string;
}) {
  const [drift] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(drift, {
        toValue: 1,
        duration: driftMs,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [drift, driftMs]);

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        {
          width: 2 * width,
          transform: [
            { translateX: drift.interpolate({ inputRange: [0, 1], outputRange: [0, -width] }) },
          ],
        },
      ]}>
      <Svg width={2 * width} height={height}>
        <Path d={waterPath(width, height, top, phase)} fill={color} fillOpacity={opacity} />
      </Svg>
    </Animated.View>
  );
}

/**
 * Semi-transparent water behind the risk card's content: it rises on mount to the share of the card
 * that matches the level (none at 0, most of the card at 5), then its waves keep drifting.
 */
export function WaterLevel({ level, color }: { level: RiskLevel; color: ColorName }) {
  const { colors } = useTheme();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [rise] = useState(() => new Animated.Value(0));
  const waterHeight = size.height * FILL[level];

  // Start only once the card is measured: before that the water has no height to rise to.
  const measured = size.height > 0;
  useEffect(() => {
    if (!measured) return;
    rise.setValue(0);
    const animation = Animated.timing(rise, {
      toValue: 1,
      duration: RISE_MS,
      delay: RISE_DELAY_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [level, measured, rise]);

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={(event) => setSize(event.nativeEvent.layout)}>
      {size.width > 0 && level > 0 ? (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              transform: [
                {
                  translateY: rise.interpolate({
                    inputRange: [0, 1],
                    outputRange: [waterHeight, 0],
                  }),
                },
              ],
            },
          ]}>
          {LAYERS.map((layer) => (
            <Wave
              key={layer.phase}
              width={size.width}
              height={size.height}
              top={size.height - waterHeight}
              phase={layer.phase}
              opacity={layer.opacity}
              driftMs={layer.driftMs}
              color={colors[color]}
            />
          ))}
        </Animated.View>
      ) : null}
    </View>
  );
}
