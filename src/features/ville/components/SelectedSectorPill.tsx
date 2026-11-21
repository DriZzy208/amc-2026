import { View } from 'react-native';

import type { Sector } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Icon, Text } from '@/shared/ui';

import { CITY, riskTone } from '../cityColors';
import { formatCount, totalUnprotected, unprotectedCount } from '../sector';
import { FIGURE } from '../textStyles';

export const PILL_HEIGHT = 56;
const ICON_SIZE = 22;
const DIVIDER_HEIGHT = 32;

type Props = {
  selected: Sector | undefined;
  /** Sectors currently listed: their total shows while nothing is selected. */
  sectors: Sector[];
};

/** Floating bar resting on the first row. It moves with the sheet. */
export function SelectedSectorPill({ selected, sectors }: Props) {
  const { spacing, radius } = useTheme();
  const ink = CITY.onPrimary;
  const count = selected ? unprotectedCount(selected) : totalUnprotected(sectors);

  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        left: spacing.xxl,
        right: spacing.xxl,
        zIndex: 1,
        height: PILL_HEIGHT,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingHorizontal: spacing.lg,
        borderRadius: radius.md,
        backgroundColor: selected ? riskTone(selected.rainRisk).ink : CITY.primary,
      }}>
      <Icon
        name={selected ? 'location' : 'search'}
        size={ICON_SIZE}
        color="onPrimary"
        scheme="dark"
      />
      <Text bold numberOfLines={1} style={{ flex: 1, color: ink }}>
        {selected ? selected.name : 'Choisir un secteur'}
      </Text>
      <View style={{ width: 1, height: DIVIDER_HEIGHT, backgroundColor: ink, opacity: 0.3 }} />
      <View style={{ alignItems: 'center' }}>
        <Text bold style={[FIGURE, { color: ink }]}>
          {formatCount(count)}
        </Text>
        <Text variant="caption" style={{ color: ink }}>
          à protéger
        </Text>
      </View>
    </View>
  );
}
