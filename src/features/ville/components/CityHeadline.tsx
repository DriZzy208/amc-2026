import { View } from 'react-native';

import type { Sector } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { formatCount, totalUnprotected } from '../sector';
import { FIGURE, MEDIUM } from '../textStyles';

export function CityHeadline({ sectors }: { sectors: Sector[] }) {
  const { spacing } = useTheme();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: spacing.sm,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
      }}>
      <Text variant="title" style={[MEDIUM, FIGURE]}>
        {formatCount(totalUnprotected(sectors))}
      </Text>
      <Text color="textMuted" style={{ flex: 1 }}>
        bâtiments sans protection connue
      </Text>
    </View>
  );
}
