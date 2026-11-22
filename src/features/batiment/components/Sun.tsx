import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

import { useTheme } from '@/shared/theme';

// A big sun centered on the card's top right corner, which crops it, like the water of the flood card.
const SIZE = 200;
const CENTER = SIZE / 2;
const CORE = 38;
const RAYS = 12;
const RAY_WIDTH = 8;
// Rays start a little off the core and stop short of the edge.
const RAY_FROM = CORE + 12;
const RAY_TO = CENTER - RAY_WIDTH;
// Faint, so the text over it stays readable.
const OPACITY = 0.3;
const GROW_MS = 1400;
// Starting size, as a share of the full sun.
const START_SCALE = 0.3;

/**
 * A big faint sun cropped by the top right corner of the climate risks card. When `play` turns on it
 * rises once: it grows from small to full size while fading in, then stays still. Shown at full size
 * at once when the user asks for less motion. Drawn first so the text sits over it.
 */
export function Sun({ play }: { play: boolean }) {
  const { colors } = useTheme();
  const [grow] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!play) return;
    let cancelled = false;
    const rise = Animated.timing(grow, {
      toValue: 1,
      duration: GROW_MS,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: true,
    });
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) grow.setValue(1);
      else rise.start();
    });
    return () => {
      cancelled = true;
      rise.stop();
    };
  }, [play, grow]);

  const scale = grow.interpolate({ inputRange: [0, 1], outputRange: [START_SCALE, 1] });
  const opacity = grow.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [0, OPACITY, OPACITY],
    extrapolate: 'clamp',
  });

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={{ position: 'absolute', top: -CENTER, right: -CENTER, width: SIZE, height: SIZE }}>
      <Animated.View style={{ position: 'absolute', inset: 0, opacity, transform: [{ scale }] }}>
        <Svg width={SIZE} height={SIZE}>
          {Array.from({ length: RAYS }, (_, i) => {
            const angle = (2 * Math.PI * i) / RAYS;
            return (
              <Line
                key={i}
                x1={CENTER + RAY_FROM * Math.cos(angle)}
                y1={CENTER + RAY_FROM * Math.sin(angle)}
                x2={CENTER + RAY_TO * Math.cos(angle)}
                y2={CENTER + RAY_TO * Math.sin(angle)}
                stroke={colors.warning}
                strokeWidth={RAY_WIDTH}
                strokeLinecap="round"
              />
            );
          })}
          <Circle cx={CENTER} cy={CENTER} r={CORE} fill={colors.warning} />
        </Svg>
      </Animated.View>
    </View>
  );
}
