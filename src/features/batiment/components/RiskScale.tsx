import { View } from 'react-native';

import { riskOnColor, type RiskLevel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';

const LEVELS: RiskLevel[] = [1, 2, 3, 4, 5];

/** Five segments drawn on the risk color: those up to the level are solid, the rest faint. */
export function RiskScale({ level }: { level: RiskLevel }) {
  const { colors, spacing, radius } = useTheme();
  const ink = colors[riskOnColor(level)];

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
            backgroundColor: ink,
            opacity: step <= level ? 1 : 0.25,
          }}
        />
      ))}
    </View>
  );
}
