import { Pressable, View } from 'react-native';

import { civicLabel, type AddressRecord } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Icon, Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

import { BOROUGH_NAMES } from '../types';

const PIN_SIZE = 40;

/** One address to open: a pin, the address and its borough, then a chevron or, in the history, an x to remove it. */
export function AddressRow({
  address,
  onPress,
  onRemove,
}: {
  address: AddressRecord;
  onPress: () => void;
  onRemove?: () => void;
}) {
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
          alignItems: 'center',
          justifyContent: 'center',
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
      {onRemove ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(
            `Retirer ${civicLabel(address)} ${address.street} de l’historique`,
            `Remove ${civicLabel(address)} ${address.street} from history`,
          )}
          onPress={onRemove}
          hitSlop={spacing.sm}
          style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}>
          <Icon name="close" size={20} color="textMuted" />
        </Pressable>
      ) : (
        <Icon name="chevron-right" size={20} color="textMuted" />
      )}
    </Pressable>
  );
}
