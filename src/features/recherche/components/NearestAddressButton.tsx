import { View } from 'react-native';

import type { AddressRecord } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, Text } from '@/shared/ui';

import { useNearestAddress } from '../hooks';

/** « Ma maison »: locates the user and hands the closest address to `onFound`. */
export function NearestAddressButton({ onFound }: { onFound: (address: AddressRecord) => void }) {
  const { spacing } = useTheme();
  const nearest = useNearestAddress();

  const locate = () =>
    nearest.mutate(undefined, { onSuccess: (address) => address && onFound(address) });

  return (
    <View style={{ gap: spacing.xs }}>
      <Button title="Ma maison" variant="secondary" loading={nearest.isPending} onPress={locate} />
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
