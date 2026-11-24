import { router } from 'expo-router';
import { ActivityIndicator, Pressable } from 'react-native';

// Carnet modules, not its index: the index also exports screens that import batiment (require cycle).
import { useHome, useSetHome } from '@/features/carnet/hooks';
import { confirmHomeReplacement } from '@/features/carnet/homeSelection';
import type { AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { ErrorState, Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

/**
 * Room the lists leave at their end so their last item can scroll above the floating button,
 * which sits just above the home indicator (up to 34 pt on iPhone).
 */
export const HOME_BUTTON_CLEARANCE = 128;

/** Main call to action, large and at the bottom in the thumb zone. Hidden once this address is the home. */
export function HomeButton({ addressKey }: { addressKey: AddressKey }) {
  const { dark, colors, spacing, radius } = useTheme();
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
          home.data
            ? confirmHomeReplacement(home.data, addressKey, () =>
                setHome.mutate(
                  { previous: home.data!, key: addressKey },
                  { onSuccess: () => router.dismissTo('/carnet') },
                ),
              )
            : setHome.mutate(addressKey, { onSuccess: () => router.dismissTo('/carnet') })
        }
        style={({ pressed }) => ({
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: spacing.lg,
          borderRadius: radius.md,
          backgroundColor: colors.primaryDark,
          opacity: pressed ? 0.85 : 1,
          // Soft black shadow so it reads as floating over the content. No hex in features: the
          // darkest token of each scheme (text in light, background in dark) is near black.
          shadowColor: dark ? colors.background : colors.text,
          shadowOpacity: 0.4,
          shadowRadius: spacing.lg,
          shadowOffset: { width: 0, height: spacing.sm },
          elevation: 12,
        })}>
        {setHome.isPending ? (
          <ActivityIndicator color={dark ? colors.text : colors.onPrimary} />
        ) : (
          <Text
            variant="subtitle"
            color={dark ? 'text' : 'onPrimary'}
            style={{ opacity: dark ? 0.9 : 1 }}>
            {t('C’est ma maison', 'This is my home')}
          </Text>
        )}
      </Pressable>
    </>
  );
}
