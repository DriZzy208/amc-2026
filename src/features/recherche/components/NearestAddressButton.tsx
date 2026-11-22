import { router } from 'expo-router';
import { View } from 'react-native';

import { beginHomeReplacement, useHome, useSetHome } from '@/features/carnet';
import type { AddressRecord } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, Text } from '@/shared/ui';

import { useNearestAddress } from '../hooks';

/** Open the carnet after saving the home, or propose a candidate during replacement. */
export function NearestAddressButton({
  onFound,
  selecting = false,
}: {
  onFound: (address: AddressRecord) => void;
  selecting?: boolean;
}) {
  const { spacing } = useTheme();
  const nearest = useNearestAddress();
  const home = useHome();
  const setHome = useSetHome();

  function locate() {
    if (home.data && !selecting) return beginHomeReplacement(home.data);
    setHome.reset();
    nearest.mutate(undefined, {
      onSuccess: (address) => {
        if (!address) return;
        if (selecting) onFound(address);
        else setHome.mutate(address.key, { onSuccess: () => router.dismissTo('/carnet') });
      },
    });
  }

  return (
    <View style={{ gap: spacing.xs }}>
      <Button
        title={selecting ? 'Utiliser ma position' : 'Choisir une maison'}
        variant="secondary"
        loading={home.isPending || nearest.isPending || setHome.isPending}
        disabled={Boolean(home.error)}
        onPress={locate}
      />
      {home.error ? (
        <Button title="Réessayer de charger ma maison" onPress={() => home.refetch()} />
      ) : null}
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
