import { riskLabel, type Sector } from '@/shared/domain';
import { Card, Text } from '@/shared/ui';

import { BOROUGH_NAMES, formatCount, unprotectedCount } from '../sector';

export function SectorRow({ sector, onPress }: { sector: Sector; onPress: () => void }) {
  return (
    <Card onPress={onPress}>
      <Text bold>{sector.name}</Text>
      <Text variant="caption" color="textMuted">
        {BOROUGH_NAMES[sector.borough]}
      </Text>
      <Text>{formatCount(unprotectedCount(sector))} bâtiments à risque sans protection connue</Text>
      <Text variant="caption" color="textMuted">
        Risque pluie : {riskLabel(sector.rainRisk)}
      </Text>
    </Card>
  );
}
