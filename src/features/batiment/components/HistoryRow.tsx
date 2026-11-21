import { View } from 'react-native';

import type { ColorName } from '@/shared/theme';
import { useTheme } from '@/shared/theme';
import { Icon, Text, type IconName } from '@/shared/ui';

import { formatIsoDate } from '../formatDate';
import type { HistoryEntry } from '../types';

const BADGES: Record<HistoryEntry['source'], { label: string; color: ColorName; icon: IconName }> =
  {
    permit: { label: 'Permis de la Ville', color: 'textMuted', icon: 'document' },
    'permit-verified': { label: 'Vérifié par permis', color: 'success', icon: 'verified' },
    declared: { label: 'Déclaré par vous', color: 'warning', icon: 'tool' },
  };

/** One step of the timeline: a dot on a vertical line, then the date, title, detail and source. */
export function HistoryRow({ entry, last }: { entry: HistoryEntry; last: boolean }) {
  const { colors, spacing, radius } = useTheme();
  const badge = BADGES[entry.source];
  // The dot carries the source color; only a permit-verified work keeps it on its label.
  const badgeInk: ColorName = entry.source === 'permit-verified' ? 'success' : 'textMuted';

  return (
    <View style={{ flexDirection: 'row', gap: spacing.md }}>
      <View style={{ alignItems: 'center', width: spacing.lg }}>
        <View
          style={{
            width: spacing.md,
            height: spacing.md,
            marginTop: spacing.xs,
            borderRadius: radius.pill,
            backgroundColor: colors[badge.color],
          }}
        />
        {last ? null : (
          <View
            style={{ flex: 1, width: 2, marginTop: spacing.xs, backgroundColor: colors.border }}
          />
        )}
      </View>
      <View style={{ flex: 1, gap: spacing.xs, paddingBottom: spacing.xl }}>
        <Text variant="caption" color="textMuted">
          {formatIsoDate(entry.date)}
        </Text>
        <Text bold>{entry.title}</Text>
        {entry.detail ? (
          <Text color="textMuted" numberOfLines={3}>
            {entry.detail}
          </Text>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
          <Icon name={badge.icon} size={16} color={badgeInk} />
          <Text variant="caption" bold color={badgeInk}>
            {badge.label}
          </Text>
        </View>
      </View>
    </View>
  );
}
