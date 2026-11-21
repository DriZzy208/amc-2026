import { View } from 'react-native';

import { useTheme, type ColorName } from '@/shared/theme';
import { Icon, Text, type IconName } from '@/shared/ui';

import { TABULAR } from '../tabular';

/** One factor of the flood risk on its own line, drawn inside the risk card in that card's ink. */
export function RiskRow({
  icon,
  label,
  value,
  ink,
}: {
  icon: IconName;
  label: string;
  value: string;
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
      <Text bold color={ink} style={TABULAR}>
        {value}
      </Text>
    </View>
  );
}
