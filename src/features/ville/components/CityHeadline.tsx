import { View } from 'react-native';

import type { Sector } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { cityTotals, formatCount } from '../sector';

export function CityHeadline({ sectors }: { sectors: Sector[] }) {
  const { spacing } = useTheme();
  const totals = cityTotals(sectors);

  return (
    <View style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }}>
      <Text variant="title" color="danger">
        {formatCount(totals.unprotected)}
      </Text>
      <Text bold>bâtiments à risque sans protection connue</Text>
      <Text variant="caption" color="textMuted">
        {Math.round(totals.protectedShare * 100)} % des {formatCount(totals.atRisk)} bâtiments à
        risque sont protégés · {sectors.length} secteurs
      </Text>
    </View>
  );
}
