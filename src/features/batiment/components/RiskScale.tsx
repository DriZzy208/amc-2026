import { View } from 'react-native';

import { riskColor, type RiskLevel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { t } from '@/shared/i18n';

const LEVELS: RiskLevel[] = [1, 2, 3, 4, 5];

/** Five segments: those up to the level in the color of that level, the rest neutral. */
export function RiskScale({ level }: { level: RiskLevel }) {
  const { colors, spacing, radius } = useTheme();

  return (
    <View
      accessible
      accessibilityLabel={t(`Niveau ${level} sur 5`, `Level ${level} of 5`)}
      style={{ flexDirection: 'row', gap: spacing.xs }}>
      {LEVELS.map((step) => (
        <View
          key={step}
          style={{
            flex: 1,
            height: spacing.sm,
            borderRadius: radius.pill,
            backgroundColor: step <= level ? colors[riskColor(level)] : colors.surfaceAlt,
          }}
        />
      ))}
    </View>
  );
}
