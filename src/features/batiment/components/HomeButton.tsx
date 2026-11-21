import { beginHomeReplacement, useHome, useSetHome } from '@/features/carnet';
import type { AddressKey } from '@/shared/domain';
import { Button, ErrorState } from '@/shared/ui';

export function HomeButton({ addressKey }: { addressKey: AddressKey }) {
  const home = useHome();
  const setHome = useSetHome();
  const isHome = home.data === addressKey;
  if (home.error) return <ErrorState error={home.error} onRetry={home.refetch} />;

  return (
    <>
      <Button
        title={isHome ? 'C’est votre maison' : 'C’est ma maison'}
        variant="secondary"
        fullWidth
        disabled={isHome || home.isPending}
        loading={setHome.isPending}
        onPress={() =>
          home.data ? beginHomeReplacement(home.data, addressKey) : setHome.mutate(addressKey)
        }
      />
      {setHome.error ? <ErrorState error={setHome.error} /> : null}
    </>
  );
}
