import { View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

/** A key figure of the building: the value first and large, the label small below it. */
export function StatTile({ value, label }: { value: string; label: string }) {
  const { colors, spacing, radius } = useTheme();

  return (
    <View
      style={{
        flexGrow: 1,
        flexBasis: '40%',
        gap: spacing.xs,
        padding: spacing.md,
        borderRadius: radius.md,
        backgroundColor: colors.background,
      }}>
      <Text variant="subtitle" numberOfLines={2}>
        {value}
      </Text>
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
    </View>
  );
}
