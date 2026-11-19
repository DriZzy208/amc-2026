import { Card, Text } from '@/shared/ui';

import type { Item } from '../types';

export function ItemCard({ item, onPress }: { item: Item; onPress?: () => void }) {
  return (
    <Card onPress={onPress}>
      <Text bold>{item.title}</Text>
      <Text color="textMuted" numberOfLines={2}>
        {item.description}
      </Text>
    </Card>
  );
}
