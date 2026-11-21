import { View } from 'react-native';

import { riskColor, type RiskLevel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';

export function RiskDot({ level }: { level: RiskLevel }) {
  const { colors, spacing, radius } = useTheme();

  return (
    <View
      style={{
        width: spacing.md,
        height: spacing.md,
        borderRadius: radius.pill,
        backgroundColor: colors[riskColor(level)],
      }}
    />
  );
}
