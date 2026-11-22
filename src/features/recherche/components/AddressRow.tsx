import { Pressable, View } from 'react-native';

import { civicLabel, type AddressRecord } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Icon, Text } from '@/shared/ui';

import { BOROUGH_NAMES } from '../types';

const PIN_SIZE = 40;

/** One address to open: a pin on the pale brand green, the address and its borough, a chevron. */
export function AddressRow({ address, onPress }: { address: AddressRecord; onPress: () => void }) {
  const { colors, spacing, radius } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.md,
        borderRadius: radius.lg,
        backgroundColor: pressed ? colors.primarySoft : 'transparent',
      })}>
      <View
        style={{
          width: PIN_SIZE,
          height: PIN_SIZE,
          borderRadius: radius.md,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.primarySoft,
        }}>
        <Icon name="location" size={20} color="primaryDark" />
      </View>
      <View style={{ flex: 1, gap: spacing.xs }}>
        <Text bold numberOfLines={1}>
          {civicLabel(address)} {address.street}
        </Text>
        <Text variant="caption" color="textMuted">
          {BOROUGH_NAMES[address.borough]}
        </Text>
      </View>
      <Icon name="chevron-right" size={20} color="textMuted" />
    </Pressable>
  );
}
