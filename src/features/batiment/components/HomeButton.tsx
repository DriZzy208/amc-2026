import { useHome, useSetHome } from '@/features/carnet';
import type { AddressKey } from '@/shared/domain';
import { Button } from '@/shared/ui';

export function HomeButton({ addressKey }: { addressKey: AddressKey }) {
  const home = useHome();
  const setHome = useSetHome();
  const isHome = home.data === addressKey;

  return (
    <Button
      title={isHome ? 'C’est votre maison' : 'C’est ma maison'}
      variant="secondary"
      fullWidth
      disabled={isHome || home.isPending}
      loading={setHome.isPending}
      onPress={() => setHome.mutate(addressKey)}
    />
  );
}
