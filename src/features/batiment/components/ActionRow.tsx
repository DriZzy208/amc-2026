import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { getSubsidy } from '@/shared/data';
import type { Action } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Icon, Text } from '@/shared/ui';

import { CostPill } from './CostPill';
import { StatIllustration } from './StatIllustration';
import { SubsidySheet } from './SubsidySheet';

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
      style={{
        flexDirection: 'row',
        gap: spacing.md,
        paddingHorizontal: spacing.sm,
        backgroundColor: highlighted ? colors.primarySoft : undefined,
      }}>
      <View aria-hidden style={{ width: size, alignItems: 'center', gap: spacing.xs }}>
        <View style={[connector, { height: spacing.md, opacity: first ? 0 : 1 }]} />
        <StatIllustration name={action.id} size={size} color="primary" />
        {last ? null : <View style={[connector, { flex: 1 }]} />}
      </View>
      <View
        style={{
          flex: 1,
          paddingVertical: spacing.lg,
          gap: spacing.xs,
          borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        }}>
        <Text variant="subtitle" accessibilityRole="header">
          {action.title}
        </Text>
        <CostPill
          amount={action.estimatedCost}
          accessibilityLabel={`Coût estimé : ${action.estimatedCost}`}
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
                  ? `${subsidies.length} programmes d’aide`
                  : '1 programme d’aide'}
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
                style={[styles.aidContent, { gap: spacing.md, paddingTop: spacing.md }]}>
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
