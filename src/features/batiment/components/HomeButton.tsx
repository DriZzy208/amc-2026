import { ActivityIndicator, Pressable } from 'react-native';

import { beginHomeReplacement, useHome, useSetHome } from '@/features/carnet';
import type { AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { ErrorState, Text } from '@/shared/ui';

/** Main call to action, large and at the bottom in the thumb zone. Hidden once this address is the home. */
export function HomeButton({ addressKey }: { addressKey: AddressKey }) {
  const { colors, spacing, radius } = useTheme();
  const home = useHome();
  const setHome = useSetHome();
  if (home.error) return <ErrorState error={home.error} onRetry={home.refetch} />;
  if (home.isPending || home.data === addressKey) return null;

  return (
    <>
      {setHome.error ? <ErrorState error={setHome.error} /> : null}
      <Pressable
        accessibilityRole="button"
        disabled={setHome.isPending}
        onPress={() =>
          home.data ? beginHomeReplacement(home.data, addressKey) : setHome.mutate(addressKey)
        }
        style={({ pressed }) => ({
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: spacing.lg,
          borderRadius: radius.lg,
          backgroundColor: colors.primaryDark,
          opacity: pressed ? 0.85 : 1,
        })}>
        {setHome.isPending ? (
          <ActivityIndicator color={colors.onPrimary} />
        ) : (
          <Text variant="subtitle" color="onPrimary">
            C’est ma maison
          </Text>
        )}
      </Pressable>
    </>
  );
}
