import { Pressable, View } from 'react-native';

import { riskLabel, type Sector } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, Text } from '@/shared/ui';

import { formatCount, protectedShare, unprotectedCount } from '../sector';
import { FIGURE, MEDIUM } from '../textStyles';
import { ProtectionMeter } from './ProtectionMeter';
import { RiskDot } from './RiskDot';

// Fixed, so the list can scroll to the neighbourhood selected on the map.
export const SECTOR_ROW_HEIGHT = 64;
const PERCENT_WIDTH = 40;

type Props = {
  sector: Sector;
  selected: boolean;
  onPress: () => void;
  onOpen: () => void;
};

export function SectorRow({ sector, selected, onPress, onOpen }: Props) {
  const { colors, spacing, radius } = useTheme();
  const share = protectedShare(sector);
  const count = formatCount(unprotectedCount(sector));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${sector.name}, risque ${riskLabel(sector.rainRisk)}, ${count} bâtiments sans protection connue`}
      onPress={onPress}
      style={({ pressed }) => ({
        height: SECTOR_ROW_HEIGHT,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingHorizontal: spacing.sm,
        borderRadius: radius.md,
        backgroundColor: selected || pressed ? colors.surface : 'transparent',
      })}>
      <View style={{ flex: 1, gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <RiskDot level={sector.rainRisk} />
          <Text numberOfLines={1} style={[MEDIUM, { flex: 1 }]}>
            {sector.name}
          </Text>
          <Text style={[MEDIUM, FIGURE]}>{count}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <ProtectionMeter share={share} />
          </View>
          <Text
            variant="caption"
            color="textMuted"
            style={[FIGURE, { width: PERCENT_WIDTH, textAlign: 'right' }]}>
            {Math.round(share * 100)} %
          </Text>
        </View>
      </View>
      {selected ? (
        <Button
          title="Détail"
          variant="secondary"
          onPress={onOpen}
          style={{
            alignSelf: 'center',
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
          }}
        />
      ) : null}
    </Pressable>
  );
}
