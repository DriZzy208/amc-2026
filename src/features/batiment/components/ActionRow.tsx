import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { getSubsidy } from '@/shared/data';
import type { Action } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Icon, Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

import { CostPill } from './CostPill';
import { StatIllustration } from './StatIllustration';
import { SubsidySheet } from './SubsidySheet';

// A linked work flashes twice, then again after a pause, until the row is touched. It does not start
// again until the work is linked again (a new screen from « En savoir plus »).
const FLASH_MS = 700;
const FLASH_PAUSE_MS = 1800;

/** A suggested work with its rationale, estimated cost and available aid. */
export function ActionRow({
  action,
  first,
  last,
  highlighted,
}: {
  action: Action;
  first: boolean;
  last: boolean;
  highlighted: boolean;
}) {
  const { colors, spacing } = useTheme();
  const size = spacing.xxl + spacing.lg;
  const connector = { width: StyleSheet.hairlineWidth, backgroundColor: colors.primary };
  const [aidOpen, setAidOpen] = useState(false);
  const [aidHeight, setAidHeight] = useState(0);
  const animatedHeight = useSharedValue(0);
  const subsidies = action.subsidies.map(getSubsidy);
  const flash = useSharedValue(0);
  const [touched, setTouched] = useState(false);
  const flashing = highlighted && !touched;

  useEffect(() => {
    if (!flashing) {
      cancelAnimation(flash);
      flash.value = withTiming(0, { duration: FLASH_MS, reduceMotion: ReduceMotion.System });
      return;
    }
    const blink = () =>
      withSequence(
        withTiming(1, { duration: FLASH_MS, reduceMotion: ReduceMotion.System }),
        withTiming(0, { duration: FLASH_MS, reduceMotion: ReduceMotion.System }),
      );
    flash.value = withRepeat(
      withSequence(blink(), blink(), withTiming(0, { duration: FLASH_PAUSE_MS })),
      -1,
    );
    return () => cancelAnimation(flash);
  }, [flashing, flash]);

  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.value }));

  useEffect(() => {
    animatedHeight.value = withSpring(aidOpen ? aidHeight : 0, {
      mass: 1,
      stiffness: 50,
      damping: 9,
      overshootClamping: false,
      reduceMotion: ReduceMotion.System,
    });
    return () => cancelAnimation(animatedHeight);
  }, [aidOpen, aidHeight, animatedHeight]);

  const maxAidHeight = aidHeight + spacing.sm;
  const aidStyle = useAnimatedStyle(() => ({
    height: Math.max(0, Math.min(animatedHeight.value, maxAidHeight)),
  }));

  return (
    <View
      // Any touch in the row stops the flashing, the aid programs' button included.
      onTouchStart={flashing ? () => setTouched(true) : undefined}
      style={{
        flexDirection: 'row',
        gap: spacing.md,
        paddingHorizontal: spacing.sm,
      }}>
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: colors.primarySoft }, flashStyle]}
      />
      <View aria-hidden style={{ width: size, alignItems: 'center', gap: spacing.xs }}>
        <View style={[connector, { height: spacing.md, opacity: first ? 0 : 1 }]} />
        <StatIllustration name={action.id} size={size} color="primary" surface="background" />
        {last ? null : <View style={[connector, { flex: 1 }]} />}
      </View>
      <View
        style={{
          flex: 1,
          paddingVertical: spacing.lg,
          gap: spacing.xs,
        }}>
        <Text variant="subtitle" accessibilityRole="header">
          {action.title}
        </Text>
        <CostPill
          amount={action.estimatedCost}
          accessibilityLabel={t(
            `Coût estimé : ${action.estimatedCost}`,
            `Estimated cost: ${action.estimatedCost}`,
          )}
        />
        <Text style={{ marginTop: spacing.xs }}>{action.why}</Text>

        {subsidies.length > 0 ? (
          <View>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: aidOpen }}
              onPress={() => setAidOpen((open) => !open)}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                alignSelf: 'stretch',
                gap: spacing.sm,
                minHeight: spacing.xl * 2,
                opacity: pressed ? 0.7 : 1,
              })}>
              <Icon name="shield" size={spacing.lg} color="textMuted" />
              <Text bold style={{ flex: 1 }}>
                {subsidies.length > 1
                  ? t(`${subsidies.length} programmes d’aide`, `${subsidies.length} aid programs`)
                  : t('1 programme d’aide', '1 aid program')}
              </Text>
              <View style={{ transform: [{ rotate: aidOpen ? '90deg' : '0deg' }] }}>
                <Icon name="chevron-right" size={spacing.lg} color="primary" />
              </View>
            </Pressable>
            <Animated.View
              accessibilityElementsHidden={!aidOpen}
              importantForAccessibility={aidOpen ? 'auto' : 'no-hide-descendants'}
              aria-hidden={!aidOpen}
              style={[styles.aidClip, aidStyle]}>
              <View
                onLayout={(event) => setAidHeight(event.nativeEvent.layout.height)}
                style={[
                  styles.aidContent,
                  // Indented under the label, after the shield icon: the programs read as sub-points.
                  { gap: spacing.sm, paddingTop: spacing.xs, paddingLeft: spacing.lg + spacing.sm },
                ]}>
                {subsidies.map((subsidy) => (
                  <SubsidySheet key={subsidy.id} subsidy={subsidy} enabled={aidOpen} />
                ))}
              </View>
            </Animated.View>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  aidClip: { overflow: 'hidden' },
  // Measure the full content independently of the animated clipping height.
  aidContent: { position: 'absolute', top: 0, left: 0, right: 0 },
});
