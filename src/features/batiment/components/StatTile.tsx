import type { ColorName } from '@/shared/theme';
import { Text, type IconName } from '@/shared/ui';

import { TABULAR } from '../tabular';
import { TintedCard } from './TintedCard';

/** A key figure of the building on a colored card: label, then the value. */
export function StatTile({
  label,
  value,
  icon,
  tint,
}: {
  label: string;
  value: string;
  icon: IconName;
  tint: ColorName;
}) {
  return (
    <TintedCard
      color={tint}
      icon={icon}
      iconColor="onPrimary"
      style={{ flexGrow: 1, flexBasis: '40%', minHeight: 120, justifyContent: 'flex-end' }}>
      <Text color="onPrimary" style={{ opacity: 0.85 }}>
        {label}
      </Text>
      <Text variant="subtitle" color="onPrimary" numberOfLines={1} style={TABULAR}>
        {value}
      </Text>
    </TintedCard>
  );
}
