import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { getSubsidy } from '@/shared/data';
import type { Action } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Icon, Text, WorkActionIcon } from '@/shared/ui';

import { CostPill } from './CostPill';
import { SubsidySheet } from './SubsidySheet';
import { TintedCard } from './TintedCard';

/** A suggested work with its rationale, estimated cost and available aid. */
export function ActionCard({ action }: { action: Action }) {
  const { colors, spacing, radius } = useTheme();
  const [aidOpen, setAidOpen] = useState(false);
  const subsidies = action.subsidies.map(getSubsidy);

  return (
    <TintedCard
      color="primarySoft"
      hexagon={false}
      wash
      style={{
        gap: spacing.md,
        borderRadius: radius.lg,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.primary,
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md }}>
        <WorkActionIcon actionId={action.id} />
        <View style={{ flex: 1, gap: spacing.xs }}>
          <Text variant="subtitle" accessibilityRole="header">
            {action.title}
          </Text>
          <CostPill
            amount={action.estimatedCost}
            accessibilityLabel={`Coût estimé : ${action.estimatedCost}`}
          />
          <Text style={{ marginTop: spacing.xs }}>{action.why}</Text>
        </View>
      </View>

      {subsidies.length > 0 ? (
        <View
          style={{
            borderTopWidth: StyleSheet.hairlineWidth,
            borderTopColor: colors.border,
            gap: spacing.md,
          }}>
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
          {aidOpen &&
            subsidies.map((subsidy) => <SubsidySheet key={subsidy.id} subsidy={subsidy} />)}
        </View>
      ) : null}
    </TintedCard>
  );
}
