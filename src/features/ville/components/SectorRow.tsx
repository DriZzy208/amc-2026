import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { riskColor, riskLabel, type Sector } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Card, Text } from '@/shared/ui';

import { BOROUGH_NAMES, formatCount, unprotectedCount } from '../sector';
import { RiskDot } from './RiskDot';

type Props = {
  sector: Sector;
  rank: number;
  selected: boolean;
  onPress: () => void;
};

export function SectorRow({ sector, rank, selected, onPress }: Props) {
  const { colors, spacing, fontSize } = useTheme();

  return (
    <Card
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        borderWidth: 2,
        borderColor: selected ? colors[riskColor(sector.rainRisk)] : 'transparent',
      }}>
      <Text variant="subtitle" color="textMuted">
        {rank}
      </Text>
      <View style={{ flex: 1, gap: spacing.xs }}>
        <Text bold>{sector.name}</Text>
        <Text variant="caption" color="textMuted">
          {BOROUGH_NAMES[sector.borough]}
        </Text>
        <Text>
          <Text bold>{formatCount(unprotectedCount(sector))}</Text> sans protection connue
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
          <RiskDot level={sector.rainRisk} />
          <Text variant="caption" color="textMuted">
            Risque pluie : {riskLabel(sector.rainRisk)}
          </Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={fontSize.subtitle} color={colors.textMuted} />
    </Card>
  );
}
