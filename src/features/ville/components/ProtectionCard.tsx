import { riskColor, type Sector } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Card, Text } from '@/shared/ui';

import { formatCount, protectedShare, unprotectedCount } from '../sector';
import { FIGURE, MEDIUM } from '../textStyles';
import { ProtectionMeter } from './ProtectionMeter';

const METER_HEIGHT = 4;

export function ProtectionCard({ sector }: { sector: Sector }) {
  const { spacing } = useTheme();
  const share = protectedShare(sector);

  return (
    <Card style={{ gap: spacing.md }}>
      <Text variant="display" color={riskColor(sector.rainRisk)} style={[MEDIUM, FIGURE]}>
        {formatCount(unprotectedCount(sector))}
      </Text>
      <Text color="textMuted">bâtiments sans protection connue</Text>
      <ProtectionMeter share={share} height={METER_HEIGHT} />
      <Text variant="caption" color="textMuted" style={FIGURE}>
        {Math.round(share * 100)} % protégés sur {formatCount(sector.buildingsAtRisk)} à risque
      </Text>
    </Card>
  );
}
