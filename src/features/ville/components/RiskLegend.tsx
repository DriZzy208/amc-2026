import { View } from 'react-native';

import type { RiskLevel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { RiskDot } from './RiskDot';

// One representative level per color of riskColor().
const LEGEND: { level: RiskLevel | null; label: string }[] = [
  { level: 4, label: 'Élevé' },
  { level: 2, label: 'Modéré à moyen' },
  { level: 1, label: 'Faible' },
  { level: null, label: 'À venir' },
];

/** Floats over the top of the map, where it cannot hide the map's legal notice. */
export function RiskLegend() {
  const { colors, spacing, radius } = useTheme();

  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: spacing.sm,
        left: spacing.sm,
        right: spacing.sm,
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: spacing.md,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: radius.md,
        backgroundColor: colors.surface,
      }}>
      <Text variant="caption" bold>
        Pluie
      </Text>
      {LEGEND.map(({ level, label }) => (
        <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
          <RiskDot level={level} />
          <Text variant="caption">{label}</Text>
        </View>
      ))}
    </View>
  );
}
