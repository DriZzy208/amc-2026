import { StyleSheet, View } from 'react-native';

import { useTheme, type ColorName } from '@/shared/theme';
import { Icon, Text, type IconName } from '@/shared/ui';

import { TABULAR } from '../tabular';

/** One factor of the flood risk on its own line: icon and label, value on the right. */
export function RiskRow({
  icon,
  label,
  value,
  color,
  last = false,
}: {
  icon: IconName;
  label: string;
  value: string;
  color?: ColorName;
  last?: boolean;
}) {
  const { colors, spacing } = useTheme();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.md,
        borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
        borderBottomColor: colors.border,
      }}>
      <Icon name={icon} size={20} color="textMuted" />
      <Text color="textMuted" style={{ flex: 1 }}>
        {label}
      </Text>
      <Text bold color={color} style={TABULAR}>
        {value}
      </Text>
    </View>
  );
}
