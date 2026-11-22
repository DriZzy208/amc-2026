import { Pressable, View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Icon, Text } from '@/shared/ui';

import { CITY, riskTone } from '../cityColors';
import { CRITERIA, type Criterion, type ShownSector } from '../criteria';
import { OptionPicker } from './OptionPicker';

export const PILL_HEIGHT = 56;
const ICON_SIZE = 22;
const DIVIDER_HEIGHT = 32;

type Props = {
  selected: ShownSector | undefined;
  criterion: Criterion;
  onCriterionChange: (criterion: Criterion) => void;
  /** Leaves the selected sector. */
  onClose: () => void;
};

/** Floating bar resting on the first row: the sector on the left, the map's criterion on the right. */
export function SelectedSectorPill({ selected, criterion, onCriterionChange, onClose }: Props) {
  const { spacing, radius } = useTheme();
  const ink = CITY.onPrimary;

  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        left: spacing.xl,
        right: spacing.xl,
        zIndex: 1,
        height: PILL_HEIGHT,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingHorizontal: spacing.md,
        borderRadius: radius.md,
        backgroundColor: selected ? riskTone(selected.level).ink : CITY.primary,
      }}>
      <Icon name="location" size={ICON_SIZE} color="onPrimary" scheme="dark" />
      {/* Takes the free space: the pin stays on the left edge, the criterion on the right one. */}
      <Text bold numberOfLines={1} style={{ flex: 1, color: ink }}>
        {selected ? selected.name : 'Tous les secteurs'}
      </Text>
      {selected ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fermer le secteur"
          onPress={onClose}
          hitSlop={spacing.sm}>
          <Icon name="close" size={ICON_SIZE} color="onPrimary" scheme="dark" />
        </Pressable>
      ) : null}
      <View style={{ width: 1, height: DIVIDER_HEIGHT, backgroundColor: ink, opacity: 0.3 }} />
      <OptionPicker
        name="Critère"
        options={CRITERIA}
        value={criterion}
        onChange={onCriterionChange}
        tone="onPrimary"
      />
    </View>
  );
}
