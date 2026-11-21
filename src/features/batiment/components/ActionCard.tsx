import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { getSubsidy } from '@/shared/data';
import type { Action } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Card, Icon, Text } from '@/shared/ui';

import { TABULAR } from '../tabular';
import { SubsidySheet } from './SubsidySheet';

/** One gesture of the plan: number, why, cost, aid (folded) and the "done" toggle. */
export function ActionCard({
  action,
  position,
  done,
  onToggleDone,
}: {
  action: Action;
  position: number;
  done: boolean;
  onToggleDone: () => void;
}) {
  const { colors, spacing, radius } = useTheme();
  const [aidOpen, setAidOpen] = useState(false);
  const subsidies = action.subsidies.map(getSubsidy);

  return (
    <Card style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md }}>
        <View
          style={{
            width: spacing.xl + spacing.sm,
            height: spacing.xl + spacing.sm,
            borderRadius: radius.pill,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: done ? colors.primary : colors.surfaceAlt,
          }}>
          {done ? (
            <Icon name="check" size={20} color="onPrimary" />
          ) : (
            <Text bold style={TABULAR}>
              {position}
            </Text>
          )}
        </View>
        <Text variant="subtitle" style={{ flex: 1 }}>
          {action.title}
        </Text>
      </View>

      <Text color="textMuted">{action.why}</Text>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Icon name="money" size={20} color="textMuted" />
        <View style={{ flex: 1 }}>
          <Text variant="caption" color="textMuted">
            Coût estimé
          </Text>
          <Text bold style={TABULAR}>
            {action.estimatedCost}
          </Text>
        </View>
      </View>

      {subsidies.length > 0 ? (
        <View
          style={{
            borderRadius: radius.md,
            backgroundColor: colors.background,
            padding: spacing.md,
            gap: spacing.md,
          }}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: aidOpen }}
            onPress={() => setAidOpen((open) => !open)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Icon name="shield" size={20} color="textMuted" />
            <Text bold style={{ flex: 1 }}>
              {subsidies.length > 1
                ? `${subsidies.length} programmes d’aide`
                : '1 programme d’aide'}
            </Text>
            <View style={{ transform: [{ rotate: aidOpen ? '90deg' : '0deg' }] }}>
              <Icon name="chevron-right" size={20} color="textMuted" />
            </View>
          </Pressable>
          {aidOpen ? (
            subsidies.map((subsidy) => <SubsidySheet key={subsidy.id} subsidy={subsidy} />)
          ) : (
            <Text variant="caption" color="textMuted">
              {subsidies.map((subsidy) => subsidy.name).join(' · ')}
            </Text>
          )}
        </View>
      ) : null}

      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        onPress={onToggleDone}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing.sm,
          paddingVertical: spacing.md,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: done ? colors.primarySoft : colors.border,
          backgroundColor: done ? colors.primarySoft : 'transparent',
          opacity: pressed ? 0.8 : 1,
        })}>
        <Icon
          name={done ? 'checkbox-checked' : 'checkbox'}
          size={20}
          color={done ? 'primary' : 'textMuted'}
        />
        <Text bold color={done ? 'primary' : 'text'}>
          {done ? 'Fait' : 'Marquer comme fait'}
        </Text>
      </Pressable>
    </Card>
  );
}
