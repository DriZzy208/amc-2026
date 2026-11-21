import { View } from 'react-native';

import { riskColor, type Sector } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Card, Text } from '@/shared/ui';

import { formatCount, protectedShare, unprotectedCount } from '../sector';

const BAR_HEIGHT = 12;

export function ProtectionCard({ sector }: { sector: Sector }) {
  const { colors, radius } = useTheme();
  const percent = Math.round(protectedShare(sector) * 100);

  return (
    <Card>
      <Text variant="display" color={riskColor(sector.rainRisk)}>
        {formatCount(unprotectedCount(sector))}
      </Text>
      <Text bold>bâtiments à risque sans protection connue</Text>
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: percent }}
        style={{
          height: BAR_HEIGHT,
          borderRadius: radius.pill,
          backgroundColor: colors.surfaceAlt,
          overflow: 'hidden',
        }}>
        <View style={{ width: `${percent}%`, height: '100%', backgroundColor: colors.success }} />
      </View>
      <Text variant="caption" color="textMuted">
        {percent} % protégés · {formatCount(sector.buildingsProtected)} sur{' '}
        {formatCount(sector.buildingsAtRisk)} bâtiments à risque
      </Text>
    </Card>
  );
}
