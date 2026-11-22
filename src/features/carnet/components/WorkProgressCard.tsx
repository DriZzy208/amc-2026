import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/shared/theme';
import { Card, Text } from '@/shared/ui';

/** A decorative construction pattern; progress remains available to screen readers. */
export function WorkProgressCard({ completed, total }: { completed: number; total: number }) {
  const { colors, dark, spacing, radius } = useTheme();
  const [trackWidth, setTrackWidth] = useState(0);
  const barHeight = spacing.xl;
  const stripePitch = spacing.lg;
  // Draw across the full track once. The animated pill reveals the stripes as it grows.
  const stripeCount = Math.ceil((trackWidth + barHeight) / stripePitch);
  const stripes = Array.from({ length: stripeCount }, (_, i) => {
    const x = i * stripePitch - barHeight;
    return `M ${x} 0 h ${stripePitch / 2} l ${barHeight} ${barHeight} h ${-stripePitch / 2} Z`;
  }).join(' ');
  const percent = total === 0 ? null : Math.round((completed / total) * 100);
  const fill = useSharedValue(percent ?? 0);

  useEffect(() => {
    // Retarget from the current position, including when another gesture changes mid-animation.
    fill.value = withSpring(percent ?? 0, {
      mass: 1,
      stiffness: 50,
      damping: 9,
      overshootClamping: false,
      reduceMotion: ReduceMotion.System,
    });
    return () => cancelAnimation(fill);
  }, [percent, fill]);

  const fillStyle = useAnimatedStyle(() => ({
    // Let the spring overshoot its target while keeping the visible fill inside the track.
    width: `${Math.max(0, Math.min(100, fill.value))}%`,
  }));

  return (
    <Card
      style={{
        backgroundColor: dark ? colors.primaryDark : colors.accent,
        alignItems: 'stretch',
        padding: spacing.xl,
        gap: spacing.lg,
      }}>
      <View style={{ gap: spacing.xs }}>
        <Text variant="subtitle" numberOfLines={1} adjustsFontSizeToFit>
          Travaux accomplis
        </Text>
        <Text variant="caption" weight="regular">
          {completed} / {total} travaux accomplis
        </Text>
      </View>
      <View
        accessible
        onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
        accessibilityRole="progressbar"
        accessibilityLabel="Progression des travaux accomplis"
        accessibilityValue={
          percent === null
            ? { text: 'Aucun travail suggéré selon les données disponibles' }
            : { min: 0, max: 100, now: percent }
        }
        style={{
          width: '100%',
          height: barHeight,
          borderRadius: radius.pill,
          backgroundColor: colors.primarySoft,
          overflow: 'hidden',
        }}>
        <Animated.View
          style={[
            {
              height: '100%',
              backgroundColor: colors.workProgress,
              borderRadius: barHeight / 2,
              overflow: 'hidden',
            },
            fillStyle,
          ]}>
          {trackWidth > 0 && (
            <Svg
              width={trackWidth}
              height={barHeight}
              style={StyleSheet.absoluteFill}
              accessible={false}>
              <Path d={stripes} fill={dark ? colors.text : colors.background} fillOpacity={0.2} />
            </Svg>
          )}
        </Animated.View>
      </View>
    </Card>
  );
}
