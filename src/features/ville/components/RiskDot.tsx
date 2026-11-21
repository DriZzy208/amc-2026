import { View } from 'react-native';

import { riskColor, type RiskLevel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';

/** A null level means the neighbourhood has no data yet. */
export function RiskDot({ level }: { level: RiskLevel | null }) {
  const { colors, spacing, radius } = useTheme();

  return (
    <View
      style={{
        width: spacing.md,
        height: spacing.md,
        borderRadius: radius.pill,
        backgroundColor: level === null ? colors.textMuted : colors[riskColor(level)],
      }}
    />
  );
}
