import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/shared/theme';

// A few wind streaks that cross the card once, behind the text.
const GUST_MS = 1800;
// Starts once the sun has begun to rise.
const DELAY_MS = 400;
const STREAK_WIDTH = 140;
const STREAK_HEIGHT = 24;
const OPACITY = 0.35;

// Vertical position (share of the card height) and lag (share of the gust) of each streak.
const STREAKS = [
  { top: 0.22, lag: 0 },
  { top: 0.5, lag: 0.12 },
  { top: 0.74, lag: 0.06 },
];

/** A streak of wind: a line ending in a small curl. */
const STREAK_PATH = 'M 2 14 C 40 14, 70 6, 100 10 S 128 20, 124 10 S 112 4, 108 10';

/**
 * One gust of wind across the climate risks card when `play` turns on: streaks slide from left to
 * right and fade, then nothing. Not shown when the user asks for less motion. It places itself over
 * the card and lets taps through.
 */
export function WindGust({ play }: { play: boolean }) {
  const { colors } = useTheme();
  const [gust] = useState(() => new Animated.Value(0));
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [reduceMotion, setReduceMotion] = useState(true);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  useEffect(() => {
    if (!play || reduceMotion || size.width === 0) return;
    const once = Animated.sequence([
      Animated.delay(DELAY_MS),
      Animated.timing(gust, {
        toValue: 1,
        duration: GUST_MS,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
    ]);
    once.start();
    return () => once.stop();
  }, [play, reduceMotion, size.width, gust]);

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      onLayout={(event) => setSize(event.nativeEvent.layout)}
      style={StyleSheet.absoluteFill}>
      {reduceMotion || size.width === 0
        ? null
        : STREAKS.map(({ top, lag }) => {
            // Each streak crosses from fully left of the card to fully right of it, a bit behind the first.
            const start = Math.min(lag, 0.9);
            const translateX = gust.interpolate({
              inputRange: [0, start, 1],
              outputRange: [-STREAK_WIDTH, -STREAK_WIDTH, size.width],
            });
            const opacity = gust.interpolate({
              inputRange: [0, start, start + (1 - start) * 0.3, start + (1 - start) * 0.7, 1],
              outputRange: [0, 0, OPACITY, OPACITY, 0],
            });
            return (
              <Animated.View
                key={top}
                style={{
                  position: 'absolute',
                  top: size.height * top - STREAK_HEIGHT / 2,
                  left: 0,
                  opacity,
                  transform: [{ translateX }],
                }}>
                <Svg width={STREAK_WIDTH} height={STREAK_HEIGHT}>
                  <Path
                    d={STREAK_PATH}
                    stroke={colors.primary}
                    strokeWidth={3}
                    strokeLinecap="round"
                    fill="none"
                  />
                </Svg>
              </Animated.View>
            );
          })}
    </View>
  );
}
