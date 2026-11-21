import { View } from 'react-native';

import type { ColorName } from '@/shared/theme';
import { useTheme } from '@/shared/theme';
import { Card, Text } from '@/shared/ui';

import type { HistoryEntry } from '../types';

const BADGES: Record<HistoryEntry['source'], { label: string; color: ColorName }> = {
  permit: { label: 'Permis', color: 'textMuted' },
  'permit-verified': { label: 'Vérifié par permis', color: 'success' },
  declared: { label: 'Déclaré', color: 'warning' },
};

export function HistoryRow({ entry }: { entry: HistoryEntry }) {
  const { colors, spacing, radius } = useTheme();
  const badge = BADGES[entry.source];

  return (
    <Card>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        {/* ISO date shown as is: parsing it with Date would shift it by the time zone. */}
        <Text variant="caption" color="textMuted">
          {entry.date.slice(0, 10)}
        </Text>
        <View
          style={{
            backgroundColor: colors.surfaceAlt,
            borderRadius: radius.pill,
            paddingHorizontal: spacing.sm,
            paddingVertical: spacing.xs,
          }}>
          <Text variant="caption" bold color={badge.color}>
            {badge.label}
          </Text>
        </View>
      </View>
      <Text bold>{entry.title}</Text>
      {entry.detail ? (
        <Text color="textMuted" numberOfLines={3}>
          {entry.detail}
        </Text>
      ) : null}
    </Card>
  );
}
