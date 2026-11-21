import { beginHomeReplacement, useHome, useSetHome } from '@/features/carnet';
import type { AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, ErrorState } from '@/shared/ui';

/** Main call to action, at the bottom in the thumb zone. Hidden once this address is the home. */
export function HomeButton({ addressKey }: { addressKey: AddressKey }) {
  const { colors } = useTheme();
  const home = useHome();
  const setHome = useSetHome();
  if (home.error) return <ErrorState error={home.error} onRetry={home.refetch} />;
  if (home.isPending || home.data === addressKey) return null;

  return (
    <>
      {setHome.error ? <ErrorState error={setHome.error} /> : null}
      <Button
        title="C’est ma maison"
        fullWidth
        style={{ backgroundColor: colors.verified }}
        loading={setHome.isPending}
        onPress={() =>
          home.data ? beginHomeReplacement(home.data, addressKey) : setHome.mutate(addressKey)
        }
      />
    </>
  );
}
