import { Pressable, View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Icon, Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

import { CITY, riskTone } from '../cityColors';
import type { ShownSector } from '../criteria';

export const PILL_HEIGHT = 56;
const ICON_SIZE = 22;
const DIVIDER_HEIGHT = 32;

type Props = {
  selected: ShownSector | undefined;
  /** Leaves the selected sector. */
  onClose: () => void;
};

/** Floating bar resting on the first row: the sector on the left, what colors the map on the right. */
export function SelectedSectorPill({ selected, onClose }: Props) {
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
        {selected ? selected.name : t('Tous les secteurs', 'All areas')}
      </Text>
      {selected ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('Fermer le secteur', 'Close area')}
          onPress={onClose}
          hitSlop={spacing.sm}>
          <Icon name="close" size={ICON_SIZE} color="onPrimary" scheme="dark" />
        </Pressable>
      ) : null}
      <View style={{ width: 1, height: DIVIDER_HEIGHT, backgroundColor: ink, opacity: 0.3 }} />
      {/* Fixed: the map is always colored by the overall score. */}
      <Text bold style={{ color: ink }}>
        {t('Score global', 'Overall score')}
      </Text>
    </View>
  );
}
