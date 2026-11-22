import { riskColor, type RiskLevel, type Sector } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Card, Text } from '@/shared/ui';

import { formatCount, hasPermitData, protectedShare, unprotectedCount } from '../sector';
import { FIGURE, MEDIUM } from '../textStyles';
import { ProtectionMeter } from './ProtectionMeter';

const METER_HEIGHT = 4;

/** Unprotected buildings, in the color of the sector's flood level when known. */
export function ProtectionCard({ sector, level }: { sector: Sector; level?: RiskLevel }) {
  const { spacing } = useTheme();
  const share = protectedShare(sector);
  const known = hasPermitData(sector);

  return (
    <Card style={{ gap: spacing.md }}>
      <Text
        variant="display"
        color={level === undefined ? 'text' : riskColor(level)}
        style={[MEDIUM, FIGURE]}>
        {formatCount(known ? unprotectedCount(sector) : sector.buildingsAtRisk)}
      </Text>
      <Text color="textMuted">
        {known ? 'bâtiments sans protection connue' : 'bâtiments à risque'}
      </Text>
      {known ? <ProtectionMeter share={share} height={METER_HEIGHT} /> : null}
      <Text variant="caption" color="textMuted" style={FIGURE}>
        {known
          ? `${Math.round(share * 100)} % protégés sur ${formatCount(sector.buildingsAtRisk)} à risque`
          : 'Clapets connus : non disponible dans cette ville'}
      </Text>
    </Card>
  );
}
