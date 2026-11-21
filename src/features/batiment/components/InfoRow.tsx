import { View } from 'react-native';

import { useTheme, type ColorName } from '@/shared/theme';
import { Text } from '@/shared/ui';

export function InfoRow({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: ColorName;
}) {
  const { spacing } = useTheme();

  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md }}>
      <Text color="textMuted" style={{ flexShrink: 1 }}>
        {label}
      </Text>
      <Text bold color={color} style={{ flexShrink: 1, textAlign: 'right' }}>
        {value}
      </Text>
    </View>
  );
}
