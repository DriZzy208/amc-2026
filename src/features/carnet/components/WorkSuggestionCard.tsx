import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import type { Action, ActionId, AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Card, Icon, Text, type IconName } from '@/shared/ui';

const WORK_ICONS: Record<ActionId, IconName> = {
  'backflow-valve': 'backflow-valve',
  'sump-pump': 'sump-pump',
  barrier: 'barrier',
  'drain-check': 'drain',
  'resilience-diagnosis': 'diagnosis',
};

export function WorkSuggestionCard({
  action,
  addressKey,
  completed,
  disabled,
  onToggle,
}: {
  action: Action;
  addressKey: AddressKey;
  completed: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  const { colors, spacing, radius } = useTheme();
  const checkScale = useSharedValue(completed ? 1 : 0);

  useEffect(() => {
    checkScale.value = withSpring(completed ? 1 : 0, {
      mass: 1,
      stiffness: 260,
      damping: 15,
      reduceMotion: ReduceMotion.System,
    });
    return () => cancelAnimation(checkScale);
  }, [completed, checkScale]);

  const checkStyle = useAnimatedStyle(() => ({
    opacity: Math.max(0, Math.min(1, checkScale.value)),
    transform: [{ scale: Math.max(0, checkScale.value) }],
  }));

  return (
    <Card
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.md,
        borderWidth: StyleSheet.hairlineWidth * 2,
        borderColor: completed ? colors.primary : colors.border,
      }}>
      <View
        style={{
          alignSelf: 'flex-start',
          width: spacing.xl + spacing.md,
          height: spacing.xl + spacing.md,
          borderRadius: radius.md,
          backgroundColor: colors.primarySoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Icon name={WORK_ICONS[action.id]} color="primary" size={spacing.xl} />
      </View>
      <View style={{ flex: 1 }}>
        <Text weight="semibold" color={completed ? 'textMuted' : 'text'}>
          {action.title}
        </Text>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`En savoir plus : ${action.title}`}
          onPress={() =>
            router.push({
              pathname: '/batiment/[key]',
              params: { key: addressKey, actionId: action.id },
            })
          }
          style={({ pressed }) => ({
            alignSelf: 'flex-start',
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.xs,
            minHeight: spacing.xl * 2,
            opacity: pressed ? 0.7 : 1,
          })}>
          <Text variant="caption" color="primary" style={{ textDecorationLine: 'underline' }}>
            En savoir plus
          </Text>
          <Icon name="arrow-right" color="primary" size={spacing.lg} />
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={action.title}
        accessibilityHint={
          completed
            ? 'Retire les travaux associés à ce geste'
            : 'Ajoute le travail correspondant à la date du jour'
        }
        accessibilityState={{ checked: completed, disabled }}
        disabled={disabled}
        onPress={onToggle}
        style={({ pressed }) => ({
          width: spacing.xl * 2,
          height: spacing.xl * 2,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.5 : pressed ? 0.7 : 1,
        })}>
        <View
          style={{
            width: spacing.xl,
            height: spacing.xl,
            borderRadius: radius.pill,
            borderWidth: StyleSheet.hairlineWidth * 2,
            borderColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                borderRadius: radius.pill,
                backgroundColor: colors.primary,
                alignItems: 'center',
                justifyContent: 'center',
              },
              checkStyle,
            ]}>
            <Icon name="check" color="onPrimary" size={spacing.lg} />
          </Animated.View>
        </View>
      </Pressable>
    </Card>
  );
}
