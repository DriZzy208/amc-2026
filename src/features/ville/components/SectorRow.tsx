import { Pressable, View } from 'react-native';

import { riskLabel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { riskTone } from '../cityColors';
import type { ShownSector } from '../criteria';
import { formatCount } from '../sector';
import { FIGURE } from '../textStyles';

const SECTOR_ROW_HEIGHT = 80;

type Props = {
  sector: ShownSector;
  selected: boolean;
  onPress: () => void;
  /** Extra color above the content, for the first row that meets the map. */
  topExtension?: number;
};

export function SectorRow({ sector, selected, onPress, topExtension = 0 }: Props) {
  const { spacing } = useTheme();
  const tone = riskTone(sector.level);
  const count = formatCount(sector.targets);
  const risk = riskLabel(sector.level);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${sector.name}, risque ${risk}, ${sector.callsPer1000} appels pour inondation par 1 000 adresses, ${count} adresses à cibler`}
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
          Risque {risk.toLowerCase()}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text variant="title" style={[FIGURE, { color: tone.ink }]}>
          {count}
        </Text>
        <Text variant="caption" style={{ color: tone.ink }}>
          à cibler
        </Text>
      </View>
    </Pressable>
  );
}
