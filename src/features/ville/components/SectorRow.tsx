import { Pressable, View } from 'react-native';

import { riskLabel, type Sector } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { riskTone } from '../cityColors';
import { formatCount, protectedShare, unprotectedCount } from '../sector';
import { FIGURE } from '../textStyles';

const SECTOR_ROW_HEIGHT = 80;

type Props = {
  sector: Sector;
  selected: boolean;
  onPress: () => void;
  /** Extra color above the content, for the first row that meets the map. */
  topExtension?: number;
};

export function SectorRow({ sector, selected, onPress, topExtension = 0 }: Props) {
  const { spacing } = useTheme();
  const tone = riskTone(sector.rainRisk);
  const count = formatCount(unprotectedCount(sector));
  const percent = Math.round(protectedShare(sector) * 100);
  const risk = riskLabel(sector.rainRisk);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${sector.name}, risque ${risk}, ${count} bâtiments sans protection connue`}
      onPress={onPress}
      style={({ pressed }) => ({
        height: SECTOR_ROW_HEIGHT + topExtension,
        paddingTop: topExtension,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingHorizontal: spacing.lg,
        backgroundColor: selected ? tone.blockSelected : pressed ? tone.blockPressed : tone.block,
      })}>
      <View style={{ flex: 1 }}>
        <Text variant="subtitle" numberOfLines={1} style={{ color: tone.ink }}>
          {sector.name}
        </Text>
        <Text variant="caption" numberOfLines={1} style={[FIGURE, { color: tone.ink }]}>
          {risk} · {percent} % protégés
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text variant="title" style={[FIGURE, { color: tone.ink }]}>
          {count}
        </Text>
        <Text variant="caption" style={{ color: tone.ink }}>
          à protéger
        </Text>
      </View>
    </Pressable>
  );
}
