import type { AddressRecord } from '@/shared/domain';
import { Card, Text } from '@/shared/ui';

import { BOROUGH_NAMES } from '../types';

export function AddressRow({ address, onPress }: { address: AddressRecord; onPress: () => void }) {
  return (
    <Card onPress={onPress}>
      <Text bold>
        {address.civic} {address.street}
      </Text>
      <Text variant="caption" color="textMuted">
        {BOROUGH_NAMES[address.borough]}
      </Text>
    </Card>
  );
}
