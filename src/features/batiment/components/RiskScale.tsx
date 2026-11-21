import { View } from 'react-native';

import { riskColor, type RiskLevel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';

const LEVELS: RiskLevel[] = [1, 2, 3, 4, 5];

/** Five segments: those up to the level take their color of the risk scale, the rest stay neutral. */
export function RiskScale({ level }: { level: RiskLevel }) {
  const { colors, spacing, radius } = useTheme();

  return (
    <View
      accessible
      accessibilityLabel={`Niveau ${level} sur 5`}
      style={{ flexDirection: 'row', gap: spacing.xs }}>
      {LEVELS.map((step) => (
        <View
          key={step}
          style={{
            flex: 1,
            height: spacing.sm,
            borderRadius: radius.pill,
            backgroundColor: step <= level ? colors[riskColor(step)] : colors.surfaceAlt,
          }}
        />
      ))}
    </View>
  );
}
