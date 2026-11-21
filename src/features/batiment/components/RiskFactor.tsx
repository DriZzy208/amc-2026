import { View } from 'react-native';

import type { ColorName } from '@/shared/theme';
import { useTheme } from '@/shared/theme';
import { Icon, Text, type IconName } from '@/shared/ui';

import { TABULAR } from '../tabular';

/** One factor of the flood risk (rain, river, basin) as a small tile: icon, value, then label. */
export function RiskFactor({
  icon,
  label,
  value,
  color,
}: {
  icon: IconName;
  label: string;
  value: string;
  color: ColorName;
}) {
  const { colors, spacing, radius } = useTheme();

  return (
    <View
      style={{
        flex: 1,
        gap: spacing.xs,
        padding: spacing.md,
        borderRadius: radius.md,
        backgroundColor: colors.background,
      }}>
      <Icon name={icon} size={20} color="textMuted" />
      <Text bold color={color} style={TABULAR}>
        {value}
      </Text>
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
    </View>
  );
}
