import { View } from 'react-native';

import type { ColorName } from '@/shared/theme';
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
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text color="textMuted">{label}</Text>
      <Text bold color={color}>
        {value}
      </Text>
    </View>
  );
}
