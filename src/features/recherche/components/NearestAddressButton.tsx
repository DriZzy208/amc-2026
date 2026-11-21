import { View } from 'react-native';

import { useSetHome } from '@/features/carnet';
import type { AddressRecord } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, Text } from '@/shared/ui';

import { useNearestAddress } from '../hooks';

/** Open the building only after its address has been saved in the owner's record. */
export function NearestAddressButton({ onFound }: { onFound: (address: AddressRecord) => void }) {
  const { spacing } = useTheme();
  const nearest = useNearestAddress();
  const setHome = useSetHome();

  function locate() {
    setHome.reset();
    nearest.mutate(undefined, {
      onSuccess: (address) => {
        if (address) setHome.mutate(address.key, { onSuccess: () => onFound(address) });
      },
    });
  }

  return (
    <View style={{ gap: spacing.xs }}>
      <Button
        title="Ma maison"
        variant="secondary"
        loading={nearest.isPending || setHome.isPending}
        onPress={locate}
      />
      {setHome.error ? (
        <Text variant="caption" color="danger">
          Impossible d’enregistrer votre maison. Réessayez.
        </Text>
      ) : null}
      {nearest.error ? (
        <Text variant="caption" color="danger">
          {nearest.error.message}
        </Text>
      ) : null}
      {nearest.isSuccess && nearest.data === null ? (
        <Text variant="caption" color="textMuted">
          Aucune adresse trouvée près de vous
        </Text>
      ) : null}
    </View>
  );
}
