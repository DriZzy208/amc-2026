import { View } from 'react-native';

// Carnet modules, not its index: the index also exports screens that import batiment (require cycle).
import { useHome } from '@/features/carnet/hooks';
import type { AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Icon, Text } from '@/shared/ui';

/** Quiet reminder at the top once this address is the owner's home. */
export function HomeBadge({ addressKey }: { addressKey: AddressKey }) {
  const { colors, spacing, radius } = useTheme();
  const home = useHome();
  if (home.data !== addressKey) return null;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: spacing.xs,
        backgroundColor: colors.primarySoft,
        borderRadius: radius.pill,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
      }}>
      <Icon name="home" size={16} color="primary" />
      <Text variant="caption" bold color="primary">
        C’est votre maison
      </Text>
    </View>
  );
}
