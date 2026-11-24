import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Icon, Text } from '@/shared/ui';

import { TABULAR } from '../tabular';

export function CostPill({
  amount,
  accessibilityLabel = amount,
}: {
  amount: string;
  accessibilityLabel?: string;
}) {
  const { colors, spacing, radius } = useTheme();

  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      style={{
        alignSelf: 'flex-start',
        maxWidth: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.sm,
        borderRadius: radius.pill,
        borderWidth: StyleSheet.hairlineWidth * 2,
        borderColor: colors.primary,
        overflow: 'hidden',
      }}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.primary, opacity: 0.08 }]} />
      <Icon name="money" color="primary" size={spacing.lg} />
      <Text variant="caption" weight="semibold" style={[TABULAR, { flexShrink: 1 }]}>
        {/* The icon stands for the $: drop it, French ("800 à 1 500 $") or English ("$800 to $1,500"). */}
        {amount.replace(/ \$(?= |$)/g, '').replace(/\$/g, '')}
      </Text>
    </View>
  );
}
