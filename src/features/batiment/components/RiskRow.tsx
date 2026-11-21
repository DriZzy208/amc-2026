import { View } from 'react-native';

import { riskLabel, type RiskLevel } from '@/shared/domain';
import { useTheme, type ColorName } from '@/shared/theme';
import { Icon, Text, type IconName } from '@/shared/ui';

import { TABULAR } from '../tabular';
import { RiskStars } from './RiskStars';

/** One factor of the flood risk on its own line: stars and word for a score, or a plain value. */
export function RiskRow({
  icon,
  label,
  level,
  value,
  ink,
}: {
  icon: IconName;
  label: string;
  level?: RiskLevel;
  value?: string;
  ink: ColorName;
}) {
  const { spacing } = useTheme();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.sm,
      }}>
      <Icon name={icon} size={20} color={ink} />
      <Text color={ink} style={{ flex: 1, opacity: 0.85 }}>
        {label}
      </Text>
      {level !== undefined ? <RiskStars level={level} /> : null}
      <Text bold color={ink} style={TABULAR}>
        {level !== undefined ? riskLabel(level) : value}
      </Text>
    </View>
  );
}
